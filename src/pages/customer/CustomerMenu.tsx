import React, { useState, useEffect, useRef } from 'react';
import { useCustomerSession } from './CustomerApp';
import { ShoppingCart, LogOut, Search, Plus, Minus, CheckCircle, Clock, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { APP_CONFIG } from '@/config/app.config';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface CustomerMenuProps {
  tableId: string;
  customerSession: { name: string; phone: string; token: string };
  onLogout: () => void;
}

const CustomerMenu: React.FC<CustomerMenuProps> = ({ tableId, customerSession, onLogout }) => {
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
        const res = await axios.get(`/api/v1/customer/menu/${tableId}`);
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
            const res = await axios.post(`/api/v1/customer/orders/${orderId}/verify-payment`, { linkId });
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
      } catch(e) {
        // invalid token
        setView('expired');
        return;
      }

      try {
        const res = await axios.get(`/api/v1/customer/orders/${tableId}?phone=${encodeURIComponent(customerSession.phone)}`);
        if (res.data.success && res.data.data.length > 0) {
          const latestOrder = res.data.data[0];
          
          if (latestOrder.status === 'voided') {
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
    const interval = setInterval(fetchOrderStatus, 5000); // poll every 5s
    return () => clearInterval(interval);
  }, [tableId]);

  const filteredItems = menuItems.filter(item => {
    if (activeCategory !== 'All' && item.categoryName !== activeCategory) return false;
    
    // In real db, item type (veg/non-veg) might be stored in metadata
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

  const placeOrder = async () => {
    if (cartItemCount === 0) return;
    try {
      const itemsPayload = Object.entries(cart).map(([id, qty]) => {
        const item = menuItems.find(i => i.id === id);
        return { itemId: id, quantity: qty, price: parseFloat(item.price) };
      });

      await axios.post('/api/v1/customer/order', {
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
      
      // The polling will pick up the new order within 5s
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    }
  };

  // ─── CART VIEW ───────────────────────────────────────────────────────────────
  if (view === 'cart') {
    return (
      <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative">
        <div className="bg-brand-primary text-white p-4 sticky top-0 z-10 shadow-md">
          <div className="flex items-center gap-3">
            <button onClick={() => setView('menu')} className="text-white hover:text-white/80">
              ← Back
            </button>
            <h1 className="text-xl font-display font-bold">Your Cart</h1>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto pb-32">
          {cartItemCount === 0 ? (
            <div className="text-center text-content-secondary mt-20">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Your cart is empty.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(cart).map(([id, qty]) => {
                const item = menuItems.find(i => i.id === id)!;
                return (
                  <div key={id} className="flex items-center gap-3 bg-surface-card p-3 rounded-xl border border-border-default shadow-sm">
                    <div className="text-3xl bg-surface-elevated w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl">🍲</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-content-primary leading-tight">{item.name}</h3>
                      <p className="text-sm text-brand-primary font-medium">₹{item.price}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-surface-elevated rounded-lg p-1">
                      <button onClick={() => updateCart(id, -1)} className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-content-primary">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-medium text-sm w-4 text-center">{qty}</span>
                      <button onClick={() => updateCart(id, 1)} className="w-7 h-7 flex items-center justify-center bg-brand-primary text-white rounded shadow-sm">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="mt-6 pt-4 border-t border-border-default space-y-2">
                <div className="flex justify-between text-content-secondary text-sm">
                  <span>Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                <div className="flex justify-between text-content-secondary text-sm">
                  <span>Taxes (5%)</span>
                  <span>₹{Math.round(cartTotal * 0.05)}</span>
                </div>
                <div className="flex justify-between text-content-primary font-bold text-lg pt-2 border-t border-border-default">
                  <span>Total</span>
                  <span>₹{cartTotal + Math.round(cartTotal * 0.05)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {cartItemCount > 0 && (
          <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-4 bg-white border-t border-border-default shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
            <button 
              onClick={placeOrder}
              className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-secondary transition-all shadow-md flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" /> Place Order
            </button>
          </div>
        )}
      </div>
    );
  }

  // ─── STATUS VIEW ─────────────────────────────────────────────────────────────
  if (view === 'status') {
    const isPending = !activeOrder || activeOrder.status === 'pending_approval';
    const isCooking = activeOrder && activeOrder.items.some((i: any) => i.status === 'preparing' || i.status === 'sent');
    const isReady = activeOrder && activeOrder.items.every((i: any) => ['ready', 'ready_to_serve', 'served', 'voided'].includes(i.status));

    const statusTitle = isReady ? 'Food is Ready!' : isCooking ? 'Cooking...' : 'Pending Approval';
    const statusDesc = isReady ? 'Your food is on its way to your table!' : isCooking ? 'Chef is preparing your delicious meal.' : 'Your order has been sent to the waiter for approval. Cooking will start shortly!';

    return (
      <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative">
        <div className="bg-brand-primary text-white p-4 sticky top-0 z-10 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="text-xl font-display font-bold">Order Status</h1>
              {activeOrder && (
                <span className="text-xs text-white/80 font-mono">#{activeOrder.id.substring(0, 8).toUpperCase()}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {waiterCooldown > 0 && (
                <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-full animate-pulse flex items-center gap-1">
                  📞 Waiter called
                </span>
              )}
              <button onClick={() => setView('menu')} className="text-white/80 hover:text-white text-sm">
                Menu
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-24 h-24 bg-brand-primary/10 rounded-full flex items-center justify-center animate-pulse">
            {isReady ? <CheckCircle className="w-12 h-12 text-status-success" /> : <Clock className="w-12 h-12 text-brand-primary" />}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-content-primary mb-2">{statusTitle}</h2>
            <p className="text-content-secondary">
              {statusDesc}
            </p>
          </div>
          
          <div className="w-full space-y-4">
            <div className="bg-surface-card p-4 rounded-xl border border-border-default text-left">
              <h3 className="font-semibold text-content-primary border-b border-border-default pb-2 mb-4">Status Timeline</h3>
              <div className="space-y-4">
                
                {/* 1. Order Placed */}
                <div className="flex items-center gap-3 opacity-100">
                  <div className="w-6 h-6 rounded-full bg-status-success text-white flex items-center justify-center text-xs">✓</div>
                  <span className="font-medium text-content-primary">Order Placed</span>
                </div>

                {/* 2. Wait for Approval or Rejected */}
                {activeOrder?.status === 'voided' ? (
                  <div className="flex items-center gap-3 opacity-100">
                    <div className="w-6 h-6 rounded-full bg-status-error text-white flex items-center justify-center text-xs">✕</div>
                    <span className="font-medium text-status-error">Order Rejected</span>
                  </div>
                ) : (
                  <div className={`flex items-center gap-3 ${!isPending ? 'opacity-100' : 'opacity-100'}`}>
                    <div className={`w-6 h-6 rounded-full ${!isPending ? 'bg-status-success' : 'bg-brand-primary animate-pulse'} text-white flex items-center justify-center text-xs`}>
                      {!isPending ? '✓' : '⏳'}
                    </div>
                    <span className={`font-medium ${isPending ? 'text-brand-primary' : 'text-content-primary'}`}>
                      {!isPending ? 'Approved' : 'Wait for Approval'}
                    </span>
                  </div>
                )}

                {/* 3. Cooking Status (Only if approved and not voided) */}
                {!isPending && activeOrder?.status !== 'voided' && (
                  <div className="flex flex-col gap-3 pt-2">
                    <div className="flex items-center gap-3 opacity-100">
                      <div className="w-6 h-6 rounded-full bg-status-success text-white flex items-center justify-center text-xs">
                        {isReady ? '✓' : '🔥'}
                      </div>
                      <span className="font-medium text-content-primary">Cooking Status</span>
                    </div>
                    
                    {/* Items List inside Cooking Status */}
                    <div className="ml-9 space-y-3 bg-surface-bg p-3 rounded-lg border border-border-default">
                      {activeOrder.items.map((item: any) => {
                        const isItemReady = ['ready', 'ready_to_serve', 'served'].includes(item.status);
                        const isItemCooking = ['preparing', 'sent'].includes(item.status);
                        
                        return (
                          <div key={item.id} className="flex justify-between items-center border-b border-border-default/50 pb-2 last:border-0 last:pb-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold">{item.quantity}x</span>
                              <span className="text-sm text-content-secondary">{item.item.name}</span>
                            </div>
                            {isItemReady ? (
                              <span className="text-xs font-bold px-2 py-1 bg-status-success-bg text-status-success rounded-full flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" /> Ready
                              </span>
                            ) : isItemCooking ? (
                              <span className="text-xs font-bold px-2 py-1 bg-brand-primary/10 text-brand-primary rounded-full flex items-center gap-1">
                                <Clock className="w-3 h-3 animate-pulse" /> Prep
                              </span>
                            ) : (
                              <span className="text-xs font-bold px-2 py-1 bg-surface-input text-content-muted rounded-full">
                                Pending
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="w-full bg-brand-primary/5 rounded-xl p-4 border border-brand-primary/20 flex flex-col gap-3">
            <p className="text-sm font-semibold text-brand-primary">Need anything else?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  if (activeOrder?.billId || activeOrder?.status === 'paid') {
                    toast.error("Bill generated. Call waiter to add items.");
                  } else {
                    setView('menu');
                  }
                }}
                className="flex-1 bg-white border border-border-default text-content-primary py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-surface-elevated transition-colors"
              >
                + Add More Items
              </button>
              <button 
                disabled={waiterCooldown > 0}
                onClick={() => {
                  toast.success('Waiter has been notified and will be here shortly!');
                  setWaiterCooldown(120);
                }}
                className={`flex-1 border py-2.5 rounded-lg text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-colors ${
                  waiterCooldown > 0 
                    ? 'bg-surface-input border-transparent text-content-muted cursor-not-allowed' 
                    : 'bg-white border-border-default text-content-primary hover:bg-surface-elevated'
                }`}
              >
                📞 {waiterCooldown > 0 ? `Wait ${waiterCooldown}s` : 'Call Waiter'}
              </button>
            </div>
          </div>
          
          <div className="w-full bg-surface-card rounded-xl p-4 border border-border-default shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
              <p className="font-bold text-content-primary">Checkout & Pay</p>
              <p className="font-bold text-lg text-brand-primary">₹{activeOrder?.total || 0}</p>
            </div>
            
            {!isReady && activeOrder?.status !== 'served' ? (
              <div className="bg-status-warning-bg border border-status-warning/30 p-3 rounded-lg">
                <p className="text-sm text-status-warning font-medium text-center">
                  Payment options will unlock once your food is ready.
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs text-content-secondary text-left mb-2">Choose how you want to pay for your meal.</p>
                
                <button 
                  disabled={billCooldown > 0}
                  onClick={async () => {
                    try {
                      setBillCooldown(999);
                      const res = await axios.post(`/api/v1/customer/orders/${activeOrder.id}/pay-online`, {
                        amount: activeOrder.total,
                        name: customerSession.name,
                        phone: customerSession.phone,
                        returnUrl: window.location.href
                      });
                      if (res.data.success) {
                        window.location.href = res.data.link_url;
                      }
                    } catch (err) {
                      toast.error('Failed to generate payment link');
                      setBillCooldown(0);
                    }
                  }}
                  className="w-full bg-brand-primary text-white py-3 rounded-lg text-sm font-bold shadow-md hover:bg-brand-secondary transition-colors flex items-center justify-center gap-2"
                >
                  💳 {billCooldown > 0 ? 'Processing...' : 'Pay Online Now (UPI/Cards)'}
                </button>
                
                <button 
                  disabled={billCooldown > 0}
                  onClick={() => {
                    toast.success('Bill requested! Waiter will bring it to your table.');
                    setBillCooldown(120);
                  }}
                  className={`w-full border py-3 rounded-lg text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-colors ${
                    billCooldown > 0 
                      ? 'bg-surface-input border-transparent text-content-muted cursor-not-allowed' 
                      : 'bg-white border-border-default text-content-primary hover:bg-surface-elevated'
                  }`}
                >
                  💵 {billCooldown > 0 ? `Wait ${billCooldown}s` : 'Pay with Cash (Call Waiter)'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── RECEIPT VIEW ────────────────────────────────────────────────────────────
  if (view === 'receipt' && receiptOrder) {
    const handleDownloadReceipt = async () => {
      const element = document.getElementById('receipt-to-download');
      if (!element) return;
      
      const toastId = toast.loading('Generating Receipt...');
      try {
        const canvas = await html2canvas(element, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: [80, (canvas.height * 80) / canvas.width]
        });
        
        pdf.addImage(imgData, 'PNG', 0, 0, 80, (canvas.height * 80) / canvas.width);
        pdf.save(`Receipt_${receiptOrder.id.slice(0, 8).toUpperCase()}.pdf`);
        toast.success('Receipt Downloaded!', { id: toastId });
      } catch (err) {
        toast.error('Failed to download receipt', { id: toastId });
      }
    };

    function clearSession(): void {
      throw new Error('Function not implemented.');
    }

    return (
      <div className="min-h-screen bg-black/60 flex items-center justify-center p-4">
        <div className="bg-surface-bg w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="bg-status-success text-white p-5 text-center shrink-0">
            <h1 className="text-xl font-display font-bold flex items-center justify-center gap-2">
              <CheckCircle className="w-6 h-6" /> Payment Successful!
            </h1>
          </div>

          <div className="flex-1 p-6 flex flex-col items-center overflow-y-auto w-full">
            <style>
              {`
                @media print {
                  @page {
                    size: 80mm auto;
                    margin: 0;
                  }
                  body {
                    margin: 0;
                    padding: 0;
                    background: white;
                  }
                  .print-receipt-container {
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 4mm !important;
                    box-shadow: none !important;
                    position: absolute;
                    left: 0;
                    top: 0;
                  }
                }
              `}
            </style>
            {/* Invoice Style Receipt */}
            <div id="receipt-to-download" className="w-full bg-white text-black p-6 rounded-none shadow-none font-mono text-xs leading-relaxed border-t-8 border-status-success relative print:w-full print:border-none print-receipt-container">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white rounded-full p-1 print:hidden">
                <CheckCircle className="w-5 h-5 text-status-success" />
              </div>
              <div className="text-center mb-6 pt-2">
                <h2 className="text-xl font-bold uppercase mb-1">{APP_CONFIG.name}</h2>
                <p className="text-gray-500 whitespace-pre-line text-[10px]">{APP_CONFIG.tagline}</p>
                <p className="text-gray-500 mt-2 text-[10px]">GSTIN: 22AAAAA0000A1Z5</p>
                <p className="text-gray-500 text-[10px]">FSSAI: 10019011000000</p>
              </div>

              <div className="border-b border-dashed border-gray-400 pb-4 mb-4 space-y-1">
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{new Date(receiptOrder.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>
                <div className="flex justify-between">
                  <span>Invoice No:</span>
                  <span>#{receiptOrder.orderNumber || receiptOrder.id.substring(0, 8).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{customerSession.name} ({customerSession.phone})</span>
                </div>
                <div className="flex justify-between font-bold mt-2">
                  <span>Table:</span>
                  <span>{tableId}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-gray-400 pb-4 mb-4">
                <div className="flex justify-between font-bold mb-2 border-b border-gray-300 pb-2 text-[10px] uppercase">
                  <span>Item</span>
                  <span>Amount</span>
                </div>
                <div className="space-y-2">
                  {receiptOrder.items.map((item: any) => (
                    <div key={item.id} className="flex justify-between">
                      <span className="pr-4">{item.quantity}x {item.item.name}</span>
                      <span>₹{Number(item.totalPrice).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-b border-dashed border-gray-400 pb-4 mb-4 space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{Number(receiptOrder.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>CGST (2.5%):</span>
                  <span>₹{(Number(receiptOrder.taxTotal) / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SGST (2.5%):</span>
                  <span>₹{(Number(receiptOrder.taxTotal) / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm pt-2 mt-2 border-t border-gray-300">
                  <span>GRAND TOTAL:</span>
                  <span>₹{Number(receiptOrder.total).toFixed(2)}</span>
                </div>
              </div>
              
              <div className="text-center mb-4 print:hidden">
                <span className="bg-status-success text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Paid Online
                </span>
              </div>
              
              <div className="hidden print:block text-center mb-4">
                <span className="font-bold text-sm uppercase">-- PAID ONLINE --</span>
              </div>

              <div className="text-center mt-6 text-gray-600">
                <p>Thank you for dining with us!</p>
                <p className="mt-1 text-[10px]">Visit us again</p>
              </div>
            </div>

          <button 
            onClick={handleDownloadReceipt}
            className="mt-6 w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold shadow-sm hover:bg-brand-secondary transition-colors print:hidden flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" /> Download Receipt
          </button>

          <button 
            onClick={() => clearSession()}
            className="mt-3 w-full py-3.5 bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-sm hover:bg-surface-input transition-colors print:hidden"
          >
            Leave Table (Logout)
          </button>
        </div>
        </div>
      </div>
    );
  }

  // ─── REJECTED VIEW ───────────────────────────────────────────────────────────
  if (view === 'rejected' && activeOrder) {
    return (
      <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col p-6 text-center border-t-8 border-status-error">
          <div className="w-16 h-16 bg-status-error-bg rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-status-error text-3xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-content-primary mb-2">Order Cancelled</h2>
          <p className="text-content-secondary mb-6 text-sm">
            Your order has been cancelled.
            <br/><br/>
            If you have already paid, your refund will be processed in 3-5 business days.
          </p>
          
          <div className="bg-surface-input rounded-xl p-4 mb-8 text-left border border-border-default">
            <p className="text-[10px] text-content-muted uppercase font-bold mb-1">Reason</p>
            <p className="text-content-primary text-sm font-medium">{activeOrder.metadata?.voidReason || 'Cancelled by restaurant or customer request.'}</p>
          </div>

          <button 
            onClick={() => {
              ignoredVoidedOrdersRef.current.push(activeOrder.id);
              localStorage.setItem('savory_ignored_voids', JSON.stringify(ignoredVoidedOrdersRef.current));
              setActiveOrder(null);
              setView('menu');
            }}
            className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold shadow-sm hover:bg-brand-secondary transition-colors"
          >
            Start Fresh (New Order)
          </button>

          <button 
            onClick={() => onLogout()}
            className="w-full mt-3 py-3.5 bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-sm hover:bg-surface-input transition-colors"
          >
            Leave Table (Logout)
          </button>
        </div>
      </div>
    );
  }

  // ─── EXPIRED VIEW ────────────────────────────────────────────────────────────
  if (view === 'expired') {
    return (
      <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col p-6 text-center border-t-8 border-status-warning">
          <div className="w-16 h-16 bg-status-warning-bg rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-status-warning text-3xl">⏰</span>
          </div>
          <h2 className="text-2xl font-bold text-content-primary mb-2">Session Expired</h2>
          <p className="text-content-secondary mb-8 text-sm">
            Your session has expired. Please scan the QR code again to start fresh.
          </p>
          
          <button 
            onClick={() => onLogout()}
            className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold shadow-sm hover:bg-brand-secondary transition-colors"
          >
            Scan Again (Start Fresh)
          </button>
        </div>
      </div>
    );
  }

  // ─── MENU VIEW (DEFAULT) ─────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative pb-24">
      {/* Sticky Header Wrapper */}
      <div className="sticky top-0 z-20 flex flex-col">
        {/* Header */}
        <div className="bg-brand-primary text-white p-4 shadow-md z-10 relative">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h1 className="text-xl font-display font-bold">Savory</h1>
              <p className="text-xs text-white/80 font-medium tracking-wider uppercase">Table {tableId.slice(0,4)} • {customerSession.name}</p>
            </div>
            <button onClick={onLogout} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <input 
              type="text" 
              placeholder="Search delicious food..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/20 border border-white/30 rounded-xl py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/60 focus:outline-none focus:bg-white/30 transition-colors"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white border-b border-border-default shadow-sm z-0 relative">
          <div className="flex overflow-x-auto p-3 gap-2 custom-scrollbar hide-scrollbar">
          {['All', ...Array.from(new Set(categories.map(c => c.name)))].map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat 
                  ? 'bg-brand-primary text-white shadow-md' 
                  : 'bg-surface-elevated text-content-secondary hover:bg-surface-input'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      </div>

      {/* Filters */}
      <div className="flex justify-center gap-4 py-3 bg-surface-bg">
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="radio" checked={filterType === 'all'} onChange={() => setFilterType('all')} className="accent-brand-primary" /> All
        </label>
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="radio" checked={filterType === 'veg'} onChange={() => setFilterType('veg')} className="accent-status-success" /> <span className="text-status-success">Veg</span>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="radio" checked={filterType === 'non-veg'} onChange={() => setFilterType('non-veg')} className="accent-status-error" /> <span className="text-status-error">Non-Veg</span>
        </label>
      </div>

      {/* Menu Items */}
      <div className="p-4 space-y-4">
        {filteredItems.length === 0 ? (
          <p className="text-center text-content-secondary py-10">No items found.</p>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className="bg-surface-card rounded-2xl p-3 flex gap-3 border border-border-default shadow-sm hover:shadow-md transition-shadow">
              <div className="w-24 h-24 bg-surface-elevated rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">🍲</span>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-content-primary leading-tight pr-2">{item.name}</h3>
                    <div className={`w-3 h-3 rounded-full border shrink-0 flex items-center justify-center ${item.type === 'veg' ? 'border-status-success' : 'border-status-error'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${item.type === 'veg' ? 'bg-status-success' : 'bg-status-error'}`} />
                    </div>
                  </div>
                  <p className="text-xs text-content-secondary mt-1 line-clamp-2">{item.description}</p>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-content-primary">₹{item.price}</span>
                  
                  {cart[item.id] ? (
                    <div className="flex items-center gap-3 bg-brand-primary text-white rounded-lg p-1 shadow-sm">
                      <button onClick={() => updateCart(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-medium text-sm w-3 text-center">{cart[item.id]}</span>
                      <button onClick={() => updateCart(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => updateCart(item.id, 1)}
                      className="px-4 py-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg text-sm font-semibold transition-colors"
                    >
                      ADD
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Active Order Button (if they navigated back to menu) */}
      {activeOrder && view === 'menu' && (
        <div className={`fixed ${cartItemCount > 0 ? 'bottom-24' : 'bottom-6'} left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] z-10`}>
          <button 
            onClick={() => setView('status')}
            className="w-full bg-surface-elevated border border-brand-primary text-brand-primary rounded-2xl p-3 flex items-center justify-between shadow-lg transition-all"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="font-semibold text-sm">View Active Order</span>
            </div>
            <span>→</span>
          </button>
        </div>
      )}

      {/* Floating Cart Button */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] z-20">
          <button 
            onClick={() => setView('cart')}
            className="w-full bg-brand-primary text-white rounded-2xl p-4 flex items-center justify-between shadow-lg hover:bg-brand-secondary transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-white text-brand-primary w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shadow-sm">
                  {cartItemCount}
                </span>
              </div>
              <span className="font-semibold text-sm">{cartItemCount} items</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">₹{cartTotal}</span>
              <span>→</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
