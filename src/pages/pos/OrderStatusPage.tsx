import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { ChefHat, Clock, Loader2, ChevronDown, ChevronUp, ShoppingBag, CheckCircle, ShieldAlert, Ban, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { OrderSkeleton } from '@/components/ui/Skeleton';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';

interface OrderItem {
  id: string;
  quantity: number;
  status: 'pending' | 'pending_approval' | 'sent' | 'preparing' | 'ready' | 'ready_to_serve' | 'served';
  item: { name: string };
  notes?: string;
}

interface Order {
  id: string;
  orderType: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
  table?: { name: string };
}

const STATUS_CONFIG = {
  sent:           { label: 'New',            dot: 'bg-status-warning',  badge: 'bg-status-warning-bg text-status-warning border-status-warning/20' },
  preparing:      { label: 'Preparing',      dot: 'bg-status-info',     badge: 'bg-status-info-bg text-status-info border-status-info/20' },
  ready:          { label: 'Kitchen Ready',  dot: 'bg-status-success',  badge: 'bg-status-success-bg text-status-success border-status-success/20' },
  ready_to_serve: { label: 'Ready to Serve', dot: 'bg-brand-primary',   badge: 'bg-brand-primary/10 text-brand-primary border-brand-primary/20' },
} as const;

const OrderStatusPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [voidOrderConfirm, setVoidOrderConfirm] = useState<string | null>(null);
  const [voidItemConfirm, setVoidItemConfirm] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const { user } = useAuthStore();
  const isOwner = user?.roles?.includes('owner');
  const isManager = isOwner || user?.roles?.includes('manager');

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
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggle = (id: string) =>
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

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

  const handleVoidOrder = (orderId: string) => {
    setVoidOrderConfirm(orderId);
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

  const handleVoidItem = (itemId: string) => {
    setVoidItemConfirm(itemId);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <ChefHat className="w-6 h-6 text-brand-primary" />
            </div>
            Order Status
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">
            Live kitchen status — read only. Updates every 5 seconds.
          </p>
        </div>
        <div className="flex gap-3 bg-surface-card px-4 py-2 rounded-xl border border-border-default shadow-sm text-sm font-semibold">
          {Object.entries(STATUS_CONFIG).map(([, cfg]) => (
            <span key={cfg.label} className="flex items-center gap-1.5 text-content-secondary">
              <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </span>
          ))}
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex items-center gap-3 bg-status-info-bg border border-status-info/20 rounded-xl px-4 py-3 text-status-info text-sm font-medium">
        <span className="text-base">👀</span>
        You are viewing kitchen status in <strong>read-only</strong> mode. Only kitchen staff can update preparation status.
      </div>

      {/* Pending Approval Section (Visible to both, but actionable only by manager) */}
      {pendingApprovalOrders.length > 0 && (
        <div className="max-w-4xl bg-status-warning-bg/50 border border-status-warning rounded-xl p-4 mb-6 shadow-sm">
          <div className="flex items-center gap-2 text-status-warning mb-4 border-b border-status-warning/20 pb-3">
            <ShieldAlert className="w-6 h-6" />
            <h2 className="text-lg font-bold">Pending Approvals ({pendingApprovalOrders.length})</h2>
          </div>
          
          <div className="grid gap-4">
            {pendingApprovalOrders.map(order => {
              const pendingItems = order.items.filter(i => i.status === 'pending_approval');
              const label = order.table ? `Table ${order.table.name}` : order.orderType.replace('_', ' ').toUpperCase();
              
              return (
                <div key={order.id} className="bg-surface-card rounded-lg p-4 border border-border-default shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-bold text-content-primary">{label}</h3>
                    <p className="text-xs font-semibold text-content-muted mt-1 uppercase">Order #{order.id.slice(0, 6)}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {pendingItems.map(item => (
                        <div key={item.id} className="flex items-center bg-surface-bg border border-border-default rounded-md overflow-hidden shadow-sm">
                          <span className="bg-surface-elevated px-2 py-1 text-xs font-bold text-content-primary border-r border-border-default">
                            {item.quantity}x
                          </span>
                          <span className="px-2 py-1 text-xs font-medium text-content-secondary">
                            {item.item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {isManager ? (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleRejectOrder(order)}
                        className="shrink-0 bg-surface-elevated text-status-error border border-border-default px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-status-error/10 transition-colors"
                      >
                        <Ban className="w-4 h-4" />
                        Reject
                      </button>
                      <button 
                        onClick={() => handleApproveOrder(order)}
                        className="shrink-0 bg-brand-primary text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-brand-secondary transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve & Send
                      </button>
                    </div>
                  ) : (
                    <div className="shrink-0 bg-surface-elevated border border-status-warning/30 text-status-warning px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm">
                      <Clock className="w-4 h-4 animate-pulse" />
                      Waiting for Manager
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-4 max-w-4xl py-6">
          {[1, 2, 3, 4].map(i => <OrderSkeleton key={i} />)}
        </div>
      ) : activeOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-content-muted">
          <div className="w-24 h-24 rounded-full bg-surface-card border border-border-default flex items-center justify-center mb-4">
            <ChefHat className="w-12 h-12 opacity-20" />
          </div>
          <h2 className="text-xl font-bold text-content-primary">Kitchen is Clear</h2>
          <p className="text-content-secondary mt-1">No active orders at the moment.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-w-4xl">
          {activeOrders.map(order => {
            const timeElapsed = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
            const isCritical = timeElapsed > 15;
            const relevantItems = order.items.filter(i => ['sent', 'preparing', 'ready', 'ready_to_serve'].includes(i.status));
            const totalQty = relevantItems.reduce((a, c) => a + c.quantity, 0);
            const isExpanded = expanded[order.id];
            const label = order.table ? `Table ${order.table.name}` : order.orderType.replace('_', ' ').toUpperCase();

            // Overall order status = worst status among items, or ready_to_serve if all are
            const overallStatus = relevantItems.every(i => i.status === 'ready_to_serve')
              ? 'ready_to_serve'
              : relevantItems.some(i => i.status === 'sent')
                ? 'sent'
                : relevantItems.some(i => i.status === 'preparing')
                  ? 'preparing'
                  : 'ready';

            const cfg = STATUS_CONFIG[overallStatus as keyof typeof STATUS_CONFIG];

            return (
              <Card
                key={order.id}
                noPadding
                className={`shrink-0 flex flex-col border-l-[6px] shadow-sm transition-all duration-200 bg-surface-card cursor-pointer hover:shadow-md ${isCritical ? 'border-l-status-error' : 'border-l-brand-primary'}`}
                onClick={() => toggle(order.id)}
              >
                {/* Compact Row */}
                <div className="p-4 flex justify-between items-center bg-surface-elevated">
                  <div className="flex items-center gap-6">
                    <div className="min-w-[130px]">
                      <h3 className="font-bold text-lg text-content-primary">{label}</h3>
                      <p className="text-xs font-semibold text-content-muted uppercase tracking-wider mt-0.5">
                        Order #{order.id.slice(0, 6)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 bg-surface-bg px-3 py-1.5 rounded-lg border border-border-default text-sm font-semibold text-content-primary">
                      <ShoppingBag className="w-4 h-4 text-brand-primary" />
                      {totalQty} Items
                    </div>
                    {/* Overall status badge */}
                    <span className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold ${cfg.badge}`}>
                      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                      {cfg.label}
                    </span>
                    
                    {overallStatus === 'ready_to_serve' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleMarkServed(order.id); }}
                        className="bg-brand-primary text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-all flex items-center gap-1 ml-2"
                      >
                        <CheckCircle className="w-4 h-4" /> Served
                      </button>
                    )}
                    {isOwner && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleVoidOrder(order.id); }}
                        className="bg-status-error text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-all flex items-center gap-1 ml-2"
                      >
                        <Ban className="w-4 h-4" /> Void
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border ${isCritical ? 'bg-status-error-bg text-status-error border-status-error/20 animate-pulse' : 'bg-surface-bg text-content-primary border-border-default'}`}>
                      <Clock className="w-4 h-4" />
                      {timeElapsed} min
                    </div>
                    <div className="text-content-muted bg-surface-bg p-1.5 rounded-full border border-border-default">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Item List (READ-ONLY) */}
                {isExpanded && (
                  <div
                    className="border-t border-border-default bg-surface-bg/30 p-4"
                    onClick={e => e.stopPropagation()}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {relevantItems.map(item => {
                        const s = STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG];
                        return (
                          <div key={item.id} className="p-4 rounded-xl border border-border-default bg-surface-card shadow-sm flex items-center gap-4">
                            <div className={`font-bold text-lg min-w-[2.5rem] h-[2.5rem] flex items-center justify-center rounded-lg border ${s?.badge || 'bg-surface-elevated border-border-default text-content-muted'}`}>
                              {item.quantity}x
                            </div>
                            <div className="flex-1">
                              <p className={`font-semibold text-base ${['ready', 'ready_to_serve'].includes(item.status) ? 'line-through text-content-muted' : 'text-content-primary'}`}>
                                {item.item.name}
                              </p>
                              {item.notes && (
                                <p className="text-xs text-status-error font-medium mt-1 bg-status-error-bg inline-block px-2 py-0.5 rounded border border-status-error/10">
                                  📝 {item.notes}
                                </p>
                              )}
                            </div>
                            {/* READ-ONLY status pill — no buttons */}
                            <div className="flex items-center gap-2">
                              {s && (
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border whitespace-nowrap ${s.badge}`}>
                                  {s.label}
                                </span>
                              )}
                              {isOwner && item.status === 'sent' && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleVoidItem(item.id); }}
                                  className="text-status-error hover:bg-status-error-bg p-2 rounded-lg transition-colors border border-transparent hover:border-status-error/30"
                                  title="Void Item"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!voidOrderConfirm} onClose={() => setVoidOrderConfirm(null)} title="Void Order">
        <div className="p-4 space-y-4">
          <p className="text-content-secondary">Are you sure you want to void this entire order? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="ghost" onClick={() => setVoidOrderConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmVoidOrder}>Void Order</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!voidItemConfirm} onClose={() => setVoidItemConfirm(null)} title="Void Item">
        <div className="p-4 space-y-4">
          <p className="text-content-secondary">Are you sure you want to void this item? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="ghost" onClick={() => setVoidItemConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmVoidItem}>Void Item</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrderStatusPage;
