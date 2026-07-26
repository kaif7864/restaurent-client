import { useState, useEffect, useRef } from 'react';
import api from '@/services/api';
import toast from 'react-hot-toast';

export const useCustomerMenu = (tableId: string, customerSession: { name: string; phone: string; token: string }) => {
  const [categories, setCategories] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('All');
  const [filterType, setFilterType] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<Record<string, number>>({});
  const [view, setView] = useState<'menu' | 'cart' | 'status' | 'receipt' | 'rejected' | 'expired'>('menu');
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const ignoredVoidedOrdersRef = useRef<string[]>(
    JSON.parse(localStorage.getItem('savory_ignored_voids') || '[]')
  );
  const [receiptOrder, setReceiptOrder] = useState<any>(null);

  const [waiterCooldown, setWaiterCooldown] = useState(0);
  const [billCooldown, setBillCooldown] = useState(0);

  const hasInitialized = useRef(false);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get(`/customer/menu/${tableId}`);
        if (res.data.success) {
          setCategories(res.data.data);
          const items = res.data.data.flatMap((c: any) => c.items.map((i: any) => ({ ...i, categoryName: c.name })));
          setMenuItems(items);
        }
      } catch (err) {
        toast.error('Failed to load menu. Table ID might be invalid.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMenu();
  }, [tableId]);

  useEffect(() => {
    const checkPaymentReturn = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('verify_payment') === 'true') {
        const orderId = params.get('order_id');
        const linkId = params.get('link_id');
        if (orderId && linkId) {
          try {
            toast.loading('Verifying payment...', { id: 'verify_payment' });
            const res = await api.post(`/customer/orders/${orderId}/verify-payment`, { linkId });
            if (res.data.success && res.data.status === 'PAID') {
              toast.success('Payment successful! Here is your receipt.', { id: 'verify_payment' });
              setReceiptOrder(res.data.order);
              setView('receipt');
              window.history.replaceState({}, '', `${window.location.pathname}?t=${tableId}`);
            } else {
              toast.error('Payment not completed or failed. Please try again.', { id: 'verify_payment' });
              window.history.replaceState({}, '', `${window.location.pathname}?t=${tableId}`);
            }
          } catch (err) {
            toast.error('Could not verify payment status.', { id: 'verify_payment' });
            window.history.replaceState({}, '', `${window.location.pathname}?t=${tableId}`);
          }
        }
      }
    };
    checkPaymentReturn();
  }, [tableId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setWaiterCooldown(prev => prev > 0 ? prev - 1 : 0);
      setBillCooldown(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchOrderStatus = async () => {
      // Check session expiration manually
      try {
        if (customerSession?.token) {
          const payload = JSON.parse(atob(customerSession.token.split('.')[1]));
          if (payload.exp && Date.now() / 1000 > payload.exp) {
            setView('expired');
            return;
          }
        }
      } catch (e) {
        // invalid token
        setView('expired');
        return;
      }

      try {
        const res = await api.get(`/customer/orders/${tableId}?phone=${encodeURIComponent(customerSession.phone)}`);
        if (res.data.success && res.data.data.length > 0) {
          const latestOrder = res.data.data[0];

          if (latestOrder.status === 'paid' || latestOrder.bill?.status === 'paid' || latestOrder.isPaid) {
            setReceiptOrder(latestOrder);
            setView('receipt');
          } else if (latestOrder.status === 'voided') {
            if (ignoredVoidedOrdersRef.current.includes(latestOrder.id)) {
              setActiveOrder(null);
            } else {
              setActiveOrder(latestOrder);
              setView('rejected');
            }
          } else {
            setActiveOrder(latestOrder); // Most recent active order
            // If we just loaded and there is an active order, switch to status view
            if (!hasInitialized.current) {
              hasInitialized.current = true;
              setView('status');
            }
          }
        } else {
          setActiveOrder(null);
          hasInitialized.current = true;
        }
      } catch (err) {
        console.error('Failed to fetch order status');
      }
    };

    fetchOrderStatus(); // initial fetch
    const interval = setInterval(fetchOrderStatus, 3000); // poll every 3s
    
    const handleOrderUpdated = () => {
      fetchOrderStatus();
    };
    window.addEventListener('order-updated', handleOrderUpdated);

    return () => {
      clearInterval(interval);
      window.removeEventListener('order-updated', handleOrderUpdated);
    };
  }, [tableId, customerSession]);

  const filteredItems = menuItems.filter(item => {
    if (activeCategory !== 'All' && item.categoryName !== activeCategory) return false;
    const itemType = item.metadata?.type || 'veg';
    if (filterType !== 'all' && itemType !== filterType) return false;
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const cartTotal = Object.entries(cart).reduce((total, [id, qty]) => {
    const item = menuItems.find(i => i.id === id);
    return total + (item ? parseFloat(item.price) * qty : 0);
  }, 0);

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const updateCart = (id: string, delta: number) => {
    setCart(prev => {
      const newQty = (prev[id] || 0) + delta;
      if (newQty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: newQty };
    });
  };

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const isSubmittingRef = useRef(false);

  const placeOrder = async () => {
    if (isSubmittingRef.current || cartItemCount === 0) return;
    isSubmittingRef.current = true;
    setIsPlacingOrder(true);
    try {
      const itemsPayload = Object.entries(cart).map(([id, qty]) => {
        const item = menuItems.find(i => i.id === id);
        return { itemId: id, quantity: qty, price: parseFloat(item.price) };
      });

      await api.post('/customer/order', {
        tableId,
        items: itemsPayload,
        customerName: customerSession.name,
        customerPhone: customerSession.phone
      }, {
        headers: { Authorization: `Bearer ${customerSession.token}` }
      });

      toast.success('Order sent to Waiter for approval!');
      setCart({});
      setView('status');
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      isSubmittingRef.current = false;
      setIsPlacingOrder(false);
    }
  };

  return {
    categories,
    menuItems,
    isLoading,
    activeCategory,
    setActiveCategory,
    filterType,
    setFilterType,
    searchQuery,
    setSearchQuery,
    cart,
    view,
    setView,
    activeOrder,
    setActiveOrder,
    ignoredVoidedOrdersRef,
    receiptOrder,
    waiterCooldown,
    setWaiterCooldown,
    billCooldown,
    setBillCooldown,
    filteredItems,
    cartTotal,
    cartItemCount,
    updateCart,
    placeOrder,
    isPlacingOrder
  };
};
