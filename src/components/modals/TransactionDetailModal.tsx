import React, { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { 
  Receipt, Clock, CheckCircle, XCircle, RefreshCw, 
  CreditCard, ShieldAlert, AlertTriangle, FileText, User, Printer
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface TransactionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: any;
  onRefresh?: () => void;
}

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  isOpen,
  onClose,
  bill,
  onRefresh
}) => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount || 0).toFixed(2)}`;

  const [refundReason, setRefundReason] = useState('');
  const [isRefunding, setIsRefunding] = useState(false);
  const [showRefundForm, setShowRefundForm] = useState(false);

  if (!bill) return null;

  const payment = bill.payments?.[0] || bill.payment || {};
  const createdAt = new Date(bill.createdAt || Date.now());
  const formattedDate = createdAt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  // Calculate 24-hour refund window
  const ageInHours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  const isWithin24Hours = ageInHours <= 24;
  const hoursLeft = Math.max(0, 24 - ageInHours).toFixed(1);
  const isRefunded = bill.status === 'refunded' || bill.status === 'voided' || payment.status === 'refunded';

  const handleInitiateRefund = async () => {
    try {
      setIsRefunding(true);
      const paymentId = payment.id || bill.id;
      const res = await api.post(`/payments/${paymentId}/refund`, {
        reason: refundReason || 'Customer return requested via POS'
      });

      toast.success(res.data.message || 'Refund initiated & Cashfree webhook triggered!');
      setIsRefunding(false);
      setShowRefundForm(false);
      if (onRefresh) onRefresh();
      onClose();
    } catch (err: any) {
      setIsRefunding(false);
      toast.error(err.response?.data?.message || 'Failed to process refund');
    }
  };

  const items = bill.orders?.[0]?.items || bill.items || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Transaction Details — #${bill.id?.slice(0, 8).toUpperCase()}`}>
      <div className="space-y-6 p-1 max-w-xl">

        {/* ── TRANSACTION HEADER SUMMARY ── */}
        <div className="bg-surface-bg p-4 rounded-2xl border border-border-default flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-content-muted block">Transaction ID</span>
            <span className="font-mono font-bold text-sm text-content-primary">#{bill.id}</span>
            <p className="text-xs text-content-secondary mt-0.5 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {formattedDate}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
              isRefunded ? 'bg-status-error-bg text-status-error border-status-error/30' :
              bill.status === 'paid' ? 'bg-status-success-bg text-status-success border-status-success/30' :
              'bg-status-warning-bg text-status-warning border-status-warning/30'
            }`}>
              ● {isRefunded ? 'REFUNDED / VOIDED' : bill.status ? bill.status.toUpperCase() : 'PAID'}
            </span>
          </div>
        </div>

        {/* ── PAYMENT GATEWAY & METRIC DETAILS ── */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-surface-card border border-border-default rounded-xl space-y-1">
            <span className="font-bold text-content-muted uppercase tracking-wider block text-[10px]">Payment Method</span>
            <div className="flex items-center gap-2 font-bold text-content-primary capitalize">
              <CreditCard className="w-4 h-4 text-brand-primary" />
              {payment.method || bill.paymentMethod || 'Online Payment'}
            </div>
            {payment.transactionId ? (
              <p className="text-[10px] font-mono text-brand-primary bg-brand-primary/5 border border-brand-primary/20 rounded px-2 py-0.5 mt-1 truncate">
                Txn: {payment.transactionId}
              </p>
            ) : (
              <p className="text-[10px] text-content-muted mt-1">No gateway Txn ID</p>
            )}
          </div>

          <div className="p-3.5 bg-surface-card border border-border-default rounded-xl space-y-1">
            <span className="font-bold text-content-muted uppercase tracking-wider block text-[10px]">Table / Order Type</span>
            <div className="font-bold text-content-primary">
              {bill.session?.table?.name ? `Table ${bill.session.table.name}` : 'Takeout / Direct POS'}
            </div>
            <p className="text-[11px] text-content-muted capitalize">
              {bill.orders?.[0]?.orderType?.replace('_', ' ') || 'dine_in'}
            </p>
          </div>
        </div>

        {/* ── LINKED ORDER IDs ── */}
        {bill.orders && bill.orders.length > 0 && (
          <div className="p-3.5 bg-surface-card border border-border-default rounded-xl space-y-2">
            <span className="font-bold text-content-muted uppercase tracking-wider block text-[10px]">Linked Orders ({bill.orders.length})</span>
            <div className="flex flex-wrap gap-2">
              {bill.orders.map((ord: any, i: number) => (
                <span
                  key={ord.id || i}
                  className="font-mono text-[11px] font-bold text-brand-primary bg-brand-primary/5 border border-brand-primary/20 rounded-lg px-2.5 py-1"
                >
                  #{ord.id?.slice(0, 8).toUpperCase()}
                  {ord.orderType && (
                    <span className="ml-1 font-normal text-content-muted capitalize">({ord.orderType.replace('_',' ')})</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── ITEMIZED BILL BREAKDOWN ── */}
        {items.length > 0 && (
          <div className="space-y-2">
            <span className="font-bold text-xs text-content-muted uppercase tracking-wider block">
              Purchased Items ({items.length})
            </span>
            <div className="border border-border-default rounded-2xl overflow-hidden bg-surface-card">
              <div className="divide-y divide-border-default max-h-48 overflow-y-auto custom-scrollbar">
                {items.map((item: any, idx: number) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-content-primary">
                        {item.quantity}x {item.item?.name || item.name || 'Menu Item'}
                      </span>
                    </div>
                    <span className="font-bold text-content-primary">
                      {formatCurrency(Number(item.price || item.totalPrice || 0))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── FINANCIAL SUMMARY ── */}
        <div className="bg-surface-bg p-4 rounded-2xl border border-border-default space-y-2 text-xs">
          <div className="flex justify-between text-content-secondary font-medium">
            <span>Subtotal</span>
            <span>{formatCurrency(bill.subtotal || bill.total)}</span>
          </div>
          <div className="flex justify-between text-content-secondary font-medium">
            <span>Taxes & Charges</span>
            <span>{formatCurrency(bill.taxTotal || 0)}</span>
          </div>
          <div className="pt-2 border-t border-border-default flex justify-between items-center text-sm font-black">
            <span className="text-content-primary">Total Paid Amount</span>
            <span className="text-brand-primary text-lg font-display">{formatCurrency(bill.total || bill.totalAmount)}</span>
          </div>
        </div>

        {/* ── CASHFREE 24-HOUR AUTOMATED REFUND / RETURN SECTION ── */}
        <div className="p-4 rounded-2xl border bg-surface-card border-border-default space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-brand-primary" />
              <span className="font-bold text-xs text-content-primary">Cashfree Automated Refund / Return</span>
            </div>

            {isWithin24Hours && !isRefunded ? (
              <span className="text-[10px] font-bold bg-status-success-bg text-status-success border border-status-success/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> {hoursLeft}h left (24h Window Active)
              </span>
            ) : (
              <span className="text-[10px] font-bold bg-surface-elevated text-content-muted border border-border-default px-2.5 py-0.5 rounded-full">
                ⏱️ Window Expired (&gt;24h)
              </span>
            )}
          </div>

          {!isRefunded && isWithin24Hours && !showRefundForm && (
            <button
              onClick={() => setShowRefundForm(true)}
              className="w-full bg-status-error-bg text-status-error hover:bg-status-error hover:text-white border border-status-error/30 p-2.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Initiate Instant Cashfree Refund & Webhook
            </button>
          )}

          {showRefundForm && !isRefunded && (
            <div className="space-y-3 pt-2 border-t border-border-default animate-in fade-in duration-200">
              <label className="text-xs font-bold text-content-primary block">
                Reason for Refund / Return:
              </label>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g. Customer returned order / wrong item billed..."
                className="w-full ui-input text-xs h-9"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowRefundForm(false)}
                  className="px-3 py-1.5 bg-surface-elevated text-content-secondary rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleInitiateRefund}
                  disabled={isRefunding}
                  className="px-4 py-1.5 bg-status-error text-white rounded-lg text-xs font-bold shadow-sm hover:bg-status-error/90 disabled:opacity-50"
                >
                  {isRefunding ? 'Processing Refund...' : 'Confirm & Trigger Cashfree Refund'}
                </button>
              </div>
            </div>
          )}

          {!isWithin24Hours && !isRefunded && (
            <div className="p-3 bg-surface-bg rounded-xl border border-border-default text-xs text-content-muted flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-status-warning flex-shrink-0 mt-0.5" />
              <span>
                Automated Cashfree refunds are restricted to 24 hours from transaction time ({formattedDate}). Manual dashboard intervention required after 24h.
              </span>
            </div>
          )}

          {isRefunded && (
            <div className="p-3 bg-status-error-bg/40 border border-status-error/30 rounded-xl text-xs text-status-error font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>Transaction Refund Processed & Voided.</span>
            </div>
          )}
        </div>

        {/* ── FOOTER ACTIONS ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={() => window.print()}
            className="bg-surface-card hover:bg-surface-elevated text-content-primary border border-border-default px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-4 h-4 text-brand-primary" /> Print Bill / Thermal Receipt
          </button>

          <button
            onClick={onClose}
            className="bg-surface-card hover:bg-surface-elevated text-content-primary border border-border-default px-4 py-2 rounded-xl text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </Modal>
  );
};

export default TransactionDetailModal;
