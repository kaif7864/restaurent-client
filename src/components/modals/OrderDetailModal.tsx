import React from 'react';
import Modal from '@/components/ui/Modal';
import { 
  ShoppingBag, Clock, User, Phone, MapPin, 
  CheckCircle, AlertCircle, Printer, X, DollarSign,
  ChefHat, CreditCard, FileText, Ban
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onRefresh?: () => void;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  order,
  onRefresh
}) => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount || 0).toFixed(2)}`;

  if (!order) return null;

  const items = order.items || [];
  const subtotal = items.reduce((sum: number, item: any) => sum + (Number(item.price || item.unitPrice || 0) * item.quantity), 0);
  const taxTotal = Number(order.taxTotal || (subtotal * 0.05));
  const grandTotal = Number(order.total || (subtotal + taxTotal));

  const createdAt = new Date(order.createdAt || Date.now()).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const handleApproveOrder = async () => {
    try {
      const pendingItems = items.filter((i: any) => i.status === 'pending_approval');
      if (pendingItems.length > 0) {
        await Promise.all(
          pendingItems.map((item: any) => api.patch(`/orders/items/${item.id}/status`, { status: 'sent' }))
        );
      } else {
        await api.patch(`/orders/${order.id}/status`, { status: 'sent' });
      }
      toast.success('Order Approved & Sent to Kitchen!');
      if (onRefresh) onRefresh();
      onClose();
    } catch (err) {
      toast.error('Failed to approve order');
    }
  };

  const handleVoidOrder = async () => {
    if (!window.confirm('Are you sure you want to void this entire order?')) return;
    try {
      await api.patch(`/orders/${order.id}/status`, { status: 'voided' });
      toast.success('Order Voided');
      if (onRefresh) onRefresh();
      onClose();
    } catch (err) {
      toast.error('Failed to void order');
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Complete Order Details — #${order.id?.slice(0, 8).toUpperCase()}`}>
      <div className="space-y-6 p-1 max-w-2xl">
        
        {/* ── HEADER SUMMARY BADGES ── */}
        <div className="bg-surface-bg p-4 rounded-2xl border border-border-default flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-black text-lg">
              {order.table?.name ? `T${order.table.name}` : 'POS'}
            </div>
            <div>
              <h3 className="font-bold text-base text-content-primary">
                {order.table?.name ? `Table ${order.table.name}` : 'Takeout / Direct Order'}
              </h3>
              <p className="text-xs text-content-muted flex items-center gap-1 mt-0.5 font-medium">
                <Clock className="w-3.5 h-3.5" /> Placed on {createdAt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
              order.status === 'paid' ? 'bg-status-success-bg text-status-success border-status-success/30' :
              order.status === 'pending_approval' ? 'bg-status-warning-bg text-status-warning border-status-warning/30 animate-pulse' :
              order.status === 'voided' ? 'bg-status-error-bg text-status-error border-status-error/30' :
              'bg-brand-primary/10 text-brand-primary border-brand-primary/30'
            }`}>
              ● {order.status ? order.status.replace('_', ' ').toUpperCase() : 'ACTIVE'}
            </span>

            <span className="text-xs font-bold bg-surface-elevated text-content-secondary px-3 py-1 rounded-full border border-border-default uppercase">
              {order.orderType || 'dine_in'}
            </span>
          </div>
        </div>

        {/* ── CUSTOMER & SESSION DETAILS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-surface-card border border-border-default rounded-xl space-y-1.5">
            <span className="font-bold text-content-muted uppercase tracking-wider block text-[10px]">Customer Details</span>
            <div className="flex items-center gap-2 text-content-primary font-bold">
              <User className="w-3.5 h-3.5 text-brand-primary" />
              {order.customerName || order.customer?.name || 'Walk-in Guest'}
            </div>
            {(order.customerPhone || order.customer?.phone) && (
              <div className="flex items-center gap-2 text-content-secondary">
                <Phone className="w-3.5 h-3.5" />
                {order.customerPhone || order.customer?.phone}
              </div>
            )}
          </div>

          <div className="p-3.5 bg-surface-card border border-border-default rounded-xl space-y-1.5">
            <span className="font-bold text-content-muted uppercase tracking-wider block text-[10px]">Staff & Kitchen Station</span>
            <div className="flex items-center gap-2 text-content-primary font-bold">
              <ChefHat className="w-3.5 h-3.5 text-brand-primary" />
              Served by: {order.waiter?.name || 'Staff Waiter'}
            </div>
            <div className="flex items-center gap-2 text-content-secondary">
              <MapPin className="w-3.5 h-3.5" />
              Station: Main Kitchen & Bar
            </div>
          </div>
        </div>

        {/* ── PAYMENT / BILL REFERENCE IDs ── */}
        {(order.bill || order.billId || order.payment) && (
          <div className="p-3.5 bg-brand-primary/5 border border-brand-primary/20 rounded-xl space-y-2">
            <span className="font-bold text-brand-primary uppercase tracking-wider block text-[10px] flex items-center gap-1">
              <CreditCard className="w-3 h-3" /> Payment Reference
            </span>
            <div className="flex flex-wrap gap-2">
              {/* Bill ID */}
              {(order.bill?.id || order.billId) && (
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-content-muted uppercase tracking-wider block">Bill ID</span>
                  <span className="font-mono text-[11px] font-bold text-content-primary bg-surface-card border border-border-default rounded px-2 py-0.5">
                    #{(order.bill?.id || order.billId)?.slice(0, 8).toUpperCase()}
                  </span>
                </div>
              )}
              {/* Gateway Transaction ID */}
              {(order.bill?.payments?.[0]?.transactionId || order.payment?.transactionId) && (
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-content-muted uppercase tracking-wider block">Gateway Txn ID</span>
                  <span className="font-mono text-[11px] font-bold text-brand-primary bg-brand-primary/5 border border-brand-primary/20 rounded px-2 py-0.5">
                    {order.bill?.payments?.[0]?.transactionId || order.payment?.transactionId}
                  </span>
                </div>
              )}
              {/* Payment Method */}
              {(order.bill?.payments?.[0]?.method || order.payment?.method) && (
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold text-content-muted uppercase tracking-wider block">Method</span>
                  <span className="font-mono text-[11px] font-semibold text-content-primary bg-surface-card border border-border-default rounded px-2 py-0.5 capitalize">
                    {order.bill?.payments?.[0]?.method || order.payment?.method}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Special Notes / Instructions */}
        {order.notes && (
          <div className="p-3 bg-status-warning-bg/50 border border-status-warning/30 rounded-xl text-xs text-status-warning font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>Special Instructions: {order.notes}</span>
          </div>
        )}

        {/* ── ITEMIZED ORDER ITEMS TABLE ── */}
        <div className="space-y-2">
          <span className="font-bold text-xs text-content-muted uppercase tracking-wider block">
            Itemized Order Breakdown ({items.length} Items)
          </span>

          <div className="border border-border-default rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-elevated text-content-muted font-bold border-b border-border-default uppercase">
                <tr>
                  <th className="p-3">Item</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Price</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default bg-surface-card">
                {items.map((item: any, idx: number) => {
                  const unitPrice = Number(item.price || item.unitPrice || item.item?.price || 0);
                  const itemSubtotal = unitPrice * item.quantity;
                  return (
                    <tr key={idx} className="hover:bg-surface-bg/50">
                      <td className="p-3">
                        <span className="font-bold text-content-primary block">{item.item?.name || item.name || 'Order Item'}</span>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <span className="text-[11px] text-content-muted block">
                            + {item.modifiers.map((m: any) => m.name || m).join(', ')}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center font-black text-content-primary">
                        {item.quantity}x
                      </td>
                      <td className="p-3 text-right text-content-secondary font-medium">
                        {formatCurrency(unitPrice)}
                      </td>
                      <td className="p-3 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          item.status === 'served' ? 'bg-status-success-bg text-status-success border-status-success/20' :
                          item.status === 'pending_approval' ? 'bg-status-warning-bg text-status-warning border-status-warning/20' :
                          'bg-surface-elevated text-content-secondary border-border-default'
                        }`}>
                          {item.status || 'Active'}
                        </span>
                      </td>
                      <td className="p-3 text-right font-bold text-content-primary">
                        {formatCurrency(itemSubtotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── FINANCIAL CALCULATION SUMMARY ── */}
        <div className="bg-surface-bg p-4 rounded-2xl border border-border-default space-y-2 text-xs">
          <div className="flex justify-between text-content-secondary font-medium">
            <span>Items Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-content-secondary font-medium">
            <span>Estimated Taxes (GST 5%)</span>
            <span>{formatCurrency(taxTotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-status-success font-medium">
              <span>Discount Applied</span>
              <span>-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-border-default flex justify-between items-center text-sm font-black">
            <span className="text-content-primary">Grand Total</span>
            <span className="text-brand-primary text-lg font-display">{formatCurrency(grandTotal)}</span>
          </div>
        </div>

        {/* ── ACTION BUTTONS FOOTER ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex gap-2">
            {order.status === 'pending_approval' && (
              <button
                onClick={handleApproveOrder}
                className="bg-status-success text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-status-success/90 transition-colors shadow-sm flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Approve Order
              </button>
            )}

            <button
              onClick={handlePrintReceipt}
              className="bg-surface-card hover:bg-surface-elevated border border-border-default text-content-primary px-3 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print KOT / Bill
            </button>
          </div>

          <div className="flex items-center gap-2">
            {order.status === 'paid' && (
              <span className="bg-status-success-bg text-status-success border border-status-success/30 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Paid & Finalized
              </span>
            )}

            {!['paid', 'voided'].includes(order.status) && (
              <button
                onClick={handleVoidOrder}
                className="bg-status-error/10 text-status-error hover:bg-status-error hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
              >
                <Ban className="w-3.5 h-3.5" /> Void Order
              </button>
            )}

            <button
              onClick={onClose}
              className="bg-surface-card hover:bg-surface-elevated text-content-secondary border border-border-default px-4 py-2 rounded-xl text-xs font-bold transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </Modal>
  );
};

export default OrderDetailModal;
