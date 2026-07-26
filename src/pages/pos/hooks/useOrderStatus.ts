import { useState, useEffect } from 'react';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface OrderItem {
  id: string;
  quantity: number;
  status: 'pending' | 'pending_approval' | 'sent' | 'preparing' | 'ready' | 'ready_to_serve' | 'served' | 'voided';
  item: { name: string };
  notes?: string;
}

interface Order {
  id: string;
  orderType: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  table?: { name: string };
}

export const useOrderStatus = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [voidOrderConfirm, setVoidOrderConfirm] = useState<string | null>(null);
  const [voidItemConfirm, setVoidItemConfirm] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data.data);
    } catch (err) {
      console.error('Failed to fetch order status', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);

    const handleRealtimeUpdate = () => fetchOrders();
    window.addEventListener('order-updated', handleRealtimeUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('order-updated', handleRealtimeUpdate);
    };
  }, []);

  const toggleExpanded = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const activeOrders = orders.filter(o =>
    o.items.some(i => ['sent', 'preparing', 'ready', 'ready_to_serve'].includes(i.status))
  );

  const pendingApprovalOrders = orders.filter(o => 
    o.items.some(i => i.status === 'pending_approval')
  );

  const handleApproveOrder = async (order: Order) => {
    const pendingItems = order.items.filter(i => i.status === 'pending_approval');
    if (pendingItems.length === 0) return;
    
    try {
      await Promise.all(
        pendingItems.map(item => 
          api.patch(`/orders/items/${item.id}/status`, { status: 'sent' })
        )
      );
      toast.success('Order Approved & Sent to Kitchen!');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to approve order');
    }
  };

  const handleRejectOrder = async (order: Order) => {
    const pendingItems = order.items.filter(i => i.status === 'pending_approval');
    if (pendingItems.length === 0) return;
    
    if (!window.confirm('Are you sure you want to reject this order?')) return;

    try {
      await Promise.all(
        pendingItems.map(item => 
          api.patch(`/orders/items/${item.id}/status`, { status: 'voided' })
        )
      );
      toast.success('Order Rejected');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to reject order');
    }
  };

  const handleMarkServed = async (orderId: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: 'served' });
      toast.success('Order marked as Served');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to mark order as served');
    }
  };

  const confirmVoidOrder = async () => {
    if (!voidOrderConfirm) return;
    try {
      await api.patch(`/orders/${voidOrderConfirm}/status`, { status: 'voided' });
      toast.success('Order voided successfully');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to void order');
    } finally {
      setVoidOrderConfirm(null);
    }
  };

  const confirmVoidItem = async () => {
    if (!voidItemConfirm) return;
    try {
      await api.patch(`/orders/items/${voidItemConfirm}/status`, { status: 'voided' });
      toast.success('Item voided successfully');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to void item');
    } finally {
      setVoidItemConfirm(null);
    }
  };

  return {
    orders,
    loading,
    voidOrderConfirm,
    setVoidOrderConfirm,
    voidItemConfirm,
    setVoidItemConfirm,
    expanded,
    toggleExpanded,
    activeOrders,
    pendingApprovalOrders,
    handleApproveOrder,
    handleRejectOrder,
    handleMarkServed,
    confirmVoidOrder,
    confirmVoidItem
  };
};
