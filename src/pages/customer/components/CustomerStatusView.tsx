import React from 'react';
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/services/api';

interface CustomerStatusViewProps {
  activeOrder: any;
  setView: (view: string) => void;
  tableId: string;
  customerSession: { name: string; phone: string; token: string };
  waiterCooldown: number;
  billCooldown: number;
  setWaiterCooldown: (val: number) => void;
  setBillCooldown: (val: number) => void;
}

export const CustomerStatusView: React.FC<CustomerStatusViewProps> = ({
  activeOrder,
  setView,
  tableId,
  customerSession,
  waiterCooldown,
  billCooldown,
  setWaiterCooldown,
  setBillCooldown,
}) => {
  const hasPendingItems = activeOrder && activeOrder.items.some((i: any) => i.status === 'pending_approval');
  const isCooking = activeOrder && activeOrder.items.some((i: any) => i.status === 'preparing' || i.status === 'sent');
  const isReady = activeOrder && activeOrder.items.every((i: any) => ['ready', 'ready_to_serve', 'served', 'voided'].includes(i.status));

  const statusTitle = isReady ? 'Food is Ready!' : isCooking ? 'Cooking...' : 'Pending Approval';
  const statusDesc = isReady
    ? 'Your food is on its way to your table!'
    : isCooking
    ? 'Chef is preparing your delicious meal.'
    : 'Your order has been sent to the waiter for approval. Cooking will start shortly!';

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative">
      <div className="bg-brand-primary text-white p-4 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-xl font-display font-bold">Order Status</h1>
            {activeOrder && (
              <span className="text-xs text-white/80 font-mono">
                #{activeOrder.id.substring(0, 8).toUpperCase()}
              </span>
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
          {isReady ? (
            <CheckCircle className="w-12 h-12 text-status-success" />
          ) : (
            <Clock className="w-12 h-12 text-brand-primary" />
          )}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-content-primary mb-2">{statusTitle}</h2>
          <p className="text-content-secondary">{statusDesc}</p>
        </div>

        {/* Timeline */}
        <div className="w-full space-y-4">
          <div className="bg-surface-card p-4 rounded-xl border border-border-default text-left">
            <h3 className="font-semibold text-content-primary border-b border-border-default pb-2 mb-4">
              Status Timeline
            </h3>
            <div className="space-y-4">
              {/* 1. Order Placed */}
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-status-success text-white flex items-center justify-center text-xs">✓</div>
                <span className="font-medium text-content-primary">Order Placed</span>
              </div>

              {/* 2. Approval / Rejected */}
              {activeOrder?.status === 'voided' ? (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-status-error text-white flex items-center justify-center text-xs">✕</div>
                  <span className="font-medium text-status-error">Order Rejected</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full ${hasPendingItems ? 'bg-brand-primary animate-pulse' : 'bg-status-success'} text-white flex items-center justify-center text-xs`}>
                    {hasPendingItems ? '⏳' : '✓'}
                  </div>
                  <span className={`font-medium ${hasPendingItems ? 'text-brand-primary font-bold' : 'text-content-primary'}`}>
                    {hasPendingItems ? 'New Items Pending Approval' : 'Order Approved'}
                  </span>
                </div>
              )}

              {/* 3. Cooking & Item Statuses (Always Visible for Active Orders) */}
              {activeOrder?.status !== 'voided' && (
                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-status-success text-white flex items-center justify-center text-xs">
                      {isReady ? '✓' : '🔥'}
                    </div>
                    <span className="font-medium text-content-primary">Cooking Status</span>
                  </div>

                  <div className="ml-9 space-y-3 bg-surface-bg p-3 rounded-lg border border-border-default">
                    {activeOrder.items.map((item: any) => {
                      const isItemVoided = item.status === 'voided';
                      const isItemReady = ['ready', 'ready_to_serve', 'served'].includes(item.status);
                      const isItemCooking = ['preparing', 'sent'].includes(item.status);
                      const rejectionReason = item.metadata?.rejectionReason || item.notes || 'Item Out of Stock';

                      return (
                        <div key={item.id} className={`flex justify-between items-center border-b border-border-default/50 pb-2 last:border-0 last:pb-0 ${isItemVoided ? 'opacity-85' : ''}`}>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-semibold ${isItemVoided ? 'line-through text-content-muted' : ''}`}>{item.quantity}x</span>
                            <span className={`text-sm ${isItemVoided ? 'line-through text-content-muted' : 'text-content-secondary'}`}>{item.item?.name || 'Order Item'}</span>
                          </div>
                          {isItemVoided ? (
                            <span className="text-[11px] font-bold px-2 py-0.5 bg-status-error-bg text-status-error border border-status-error/30 rounded-full flex items-center gap-1 shadow-xs" title={`Reason: ${rejectionReason}`}>
                              <AlertTriangle className="w-3 h-3 text-status-error flex-shrink-0" />
                              <span className="truncate max-w-[140px]">Rejected: {rejectionReason}</span>
                            </span>
                          ) : isItemReady ? (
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

        {/* Quick Actions */}
        <div className="w-full bg-brand-primary/5 rounded-xl p-4 border border-brand-primary/20 flex flex-col gap-3">
          <p className="text-sm font-semibold text-brand-primary">Need anything else?</p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (activeOrder?.billId || activeOrder?.status === 'paid') {
                  toast.error('Bill generated. Call waiter to add items.');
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
              onClick={async () => {
                try {
                  if (tableId) {
                    await api.post(`/tables/${tableId}/call-waiter`);
                  }
                  toast.success('Waiter has been notified! Staff will be at your table shortly.');
                  setWaiterCooldown(60);
                } catch (err) {
                  toast.error('Failed to notify waiter. Please try again.');
                }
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

        {/* Checkout */}
        <div className="w-full bg-surface-card rounded-xl p-4 border border-border-default shadow-sm flex flex-col gap-3">
          <div className="flex justify-between items-center mb-1">
            <p className="font-bold text-content-primary">Checkout &amp; Pay</p>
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
                    const res = await api.post(`/customer/orders/${activeOrder.id}/pay-online`, {
                      amount: activeOrder.total,
                      name: customerSession.name,
                      phone: customerSession.phone,
                      returnUrl: window.location.href,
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
};
