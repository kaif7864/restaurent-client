import React, { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { 
  Receipt, Clock, CheckCircle, XCircle, RefreshCw, 
  CreditCard, ShieldAlert, AlertTriangle, FileText, User, Printer,
  Copy, Check, ExternalLink, QrCode, Phone, Hash, Utensils, Tag,
  Building, CheckSquare, Layers, Wallet, ArrowRight, ShieldCheck, Sparkles, AlertCircle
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

type TabType = 'overview' | 'receipt' | 'customer' | 'refund';

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  isOpen,
  onClose,
  bill,
  onRefresh
}) => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount || 0).toFixed(2)}`;

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [refundReason, setRefundReason] = useState('');
  const [isRefunding, setIsRefunding] = useState(false);
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!bill) return null;

  const payment = bill.payments?.[0] || bill.payment || {};
  const payments = bill.payments && bill.payments.length > 0 
    ? bill.payments 
    : [bill.payment || { 
        id: `pay_${bill.id?.slice(0, 8)}`,
        method: bill.paymentMethod || (bill.metadata as any)?.paymentMethod || 'cash', 
        amount: bill.total || bill.totalAmount || 0, 
        status: 'completed',
        transactionId: bill.transactionId || (bill.metadata as any)?.transactionId || (bill.metadata as any)?.cashfreeLinkId
      }];

  const isSyntheticPayment = payment?.id?.startsWith('synthetic_') || payment?._isSynthetic || bill._isStandaloneOrder;
  const totalPaid = payments.reduce((acc: number, p: any) => acc + (p.status === 'completed' ? Number(p.amount || 0) : 0), 0);
  const billTotal = Number(bill.total ?? bill.totalAmount ?? 0);
  const overpayment = Math.max(0, totalPaid - billTotal);
  const isOverpaid = overpayment > 0.01 && billTotal > 0;
  const hasOnlinePayment = payments.some((p: any) => {
    const m = (p.method || '').toLowerCase();
    return m.includes('online') || m.includes('cashfree') || m.includes('upi') || Boolean(p.transactionId);
  });

  const tableName = bill.tableName || bill.session?.table?.name || bill.table?.name || null;
  const sectionName = bill.session?.table?.section || bill.table?.section || null;
  const guestCount = bill.session?.guestCount || bill.guestCount || null;
  
  const createdAt = new Date(bill.createdAt || Date.now());
  const formattedDate = createdAt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const primaryOrder = bill.orders?.[0] || {};
  const orderMetadata = primaryOrder.metadata || bill.metadata || {};
  const customerName = orderMetadata.customerName || bill.customerName || null;
  const customerPhone = orderMetadata.customerPhone || bill.customerPhone || null;
  const orderType = primaryOrder.orderType || bill.orderType || (tableName ? 'dine_in' : 'takeout');
  const orderSource = primaryOrder.source || bill.source || (orderMetadata.isGuestApp ? 'customer_qr' : 'pos');

  const ageInHours = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  const isWithin24Hours = ageInHours <= 24;
  const hoursLeft = Math.max(0, 24 - ageInHours).toFixed(1);
  const isRefunded = bill.status === 'refunded' || bill.status === 'voided' || payment.status === 'refunded';

  const primaryUtr = payments.find((p: any) => p.transactionId)?.transactionId 
    || (bill.metadata as any)?.cashfreeLinkId 
    || (bill.metadata as any)?.transactionId 
    || null;

  const copyToClipboard = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleInitiateRefund = async () => {
    if (isSyntheticPayment) {
      toast.error('Cannot refund this transaction — no real payment record exists.');
      return;
    }
    try {
      setIsRefunding(true);
      const paymentId = payment.id || bill.id;
      const res = await api.post(`/payments/${paymentId}/refund`, {
        reason: refundReason || 'Customer return requested via POS'
      });

      toast.success(res.data.message || 'Refund initiated successfully!');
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
  const discountAmount = Number(bill.discount || 0);
  const tipAmount = Number(bill.tip || 0);
  const taxTotal = Number(bill.taxTotal || 0);
  const subtotal = Number(bill.subtotal || billTotal - taxTotal + discountAmount - tipAmount);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Transaction Details" className="max-w-xl">
      {/* ── SINGLE UNIFIED CONTAINER (NO NESTED SCROLLBARS) ── */}
      <div className="space-y-4">

        {/* ── 1. FINTECH HERO CARD BANNER ── */}
        <div className="relative overflow-hidden bg-gradient-to-br from-surface-elevated via-surface-card to-surface-elevated p-5 rounded-3xl border border-border-default shadow-card text-center space-y-3">
          
          {/* Status Icon Badge */}
          <div className="flex justify-center">
            {isRefunded ? (
              <div className="w-12 h-12 rounded-2xl bg-status-error-bg text-status-error border border-status-error/30 flex items-center justify-center shadow-xs">
                <RefreshCw className="w-6 h-6 animate-spin" />
              </div>
            ) : bill.status === 'payment_discrepancy' || isOverpaid ? (
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/30 flex items-center justify-center shadow-xs">
                <AlertTriangle className="w-6 h-6 animate-bounce" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-status-success-bg text-status-success border border-status-success/30 flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
            )}
          </div>

          {/* Amount Display */}
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-content-muted">Total Settled</span>
            <h2 className="text-4xl font-black font-display text-content-primary tracking-tight mt-0.5">
              {formatCurrency(billTotal)}
            </h2>
            <p className="text-xs text-content-secondary mt-1 font-semibold">
              {hasOnlinePayment ? 'Paid via Online Payment Gateway (Cashfree/UPI)' : 'Settled in Cash at POS Register'}
            </p>
          </div>

          {/* Sub-bar with Bill ID & UTR Pills */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            
            {/* Bill ID Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-surface-bg border border-border-default text-xs font-mono">
              <span className="text-content-muted font-sans font-bold text-[10px]">ID:</span>
              <strong className="text-brand-primary">#{bill.id.slice(0, 8).toUpperCase()}</strong>
              <button
                onClick={() => copyToClipboard(bill.id, 'hero_bill', 'Bill ID')}
                className="ml-1 hover:text-brand-primary transition-colors text-content-secondary"
                title="Copy Bill ID"
              >
                {copiedKey === 'hero_bill' ? <Check className="w-3.5 h-3.5 text-status-success" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Primary UTR Pill */}
            {primaryUtr && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-brand-primary/10 border border-brand-primary/30 text-xs font-mono">
                <span className="text-brand-primary font-sans font-bold text-[10px]">UTR:</span>
                <strong className="text-brand-primary">{primaryUtr}</strong>
                <button
                  onClick={() => copyToClipboard(primaryUtr, 'hero_utr', 'Bank UTR')}
                  className="ml-1 hover:text-brand-primary transition-colors text-brand-primary font-bold"
                  title="Copy UTR"
                >
                  {copiedKey === 'hero_utr' ? <Check className="w-3.5 h-3.5 text-status-success" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            {/* Date Pill */}
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-surface-bg border border-border-default text-xs text-content-secondary font-medium">
              <Clock className="w-3 h-3 text-brand-primary" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* ── 2. SEGMENTED TABS NAV ── */}
        <div className="flex border-b border-border-default text-xs font-bold gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'border-brand-primary text-brand-primary font-black'
                : 'border-transparent text-content-secondary hover:text-content-primary'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" /> Overview & UTR
          </button>

          <button
            onClick={() => setActiveTab('receipt')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'receipt'
                ? 'border-brand-primary text-brand-primary font-black'
                : 'border-transparent text-content-secondary hover:text-content-primary'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" /> Itemized Bill ({items.length})
          </button>

          <button
            onClick={() => setActiveTab('customer')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'customer'
                ? 'border-brand-primary text-brand-primary font-black'
                : 'border-transparent text-content-secondary hover:text-content-primary'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Customer & Table
          </button>

          <button
            onClick={() => setActiveTab('refund')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'refund'
                ? 'border-brand-primary text-brand-primary font-black'
                : 'border-transparent text-content-secondary hover:text-content-primary'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refund Actions
          </button>
        </div>

        {/* ── 3. TAB CONTENTS (NO INNER NESTED SCROLLBARS) ── */}

        {/* ── TAB 1: OVERVIEW & UTR DETAILS ── */}
        {activeTab === 'overview' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            
            {/* UTR HERO CARD */}
            <div className="bg-surface-card border border-border-default rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex justify-between items-center">
                <span className="font-black text-xs text-content-muted uppercase tracking-wider flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-brand-primary" />
                  Bank UTR & Gateway Settlement
                </span>
                <span className="text-[10px] font-bold text-content-secondary bg-surface-elevated px-2 py-0.5 rounded-full border border-border-default">
                  {payments.length} Settlement Record(s)
                </span>
              </div>

              <div className="space-y-2.5">
                {payments.map((p: any, idx: number) => {
                  const utr = p.transactionId 
                    || (bill.metadata as any)?.cashfreeLinkId 
                    || (bill.metadata as any)?.transactionId 
                    || null;
                  const isCash = (p.method || '').toLowerCase() === 'cash';

                  return (
                    <div key={p.id || idx} className="p-3.5 bg-surface-bg border border-border-default rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                            isCash ? 'bg-status-success-bg text-status-success border border-status-success/20' : 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20'
                          }`}>
                            {isCash ? <Wallet className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-xs text-content-primary capitalize">
                                {p.method || 'online'} Payment
                              </span>
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                p.status === 'completed' ? 'bg-status-success-bg text-status-success' :
                                p.status === 'refunded' ? 'bg-status-error-bg text-status-error' :
                                'bg-surface-elevated text-content-muted'
                              }`}>
                                ● {p.status || 'completed'}
                              </span>
                            </div>
                            <span className="text-[10px] text-content-muted block mt-0.5 font-medium">
                              Time: {new Date(p.createdAt || createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                            </span>
                          </div>
                        </div>

                        <span className="font-black text-sm font-mono text-content-primary">
                          {formatCurrency(Number(p.amount || 0))}
                        </span>
                      </div>

                      {/* UTR CODE HIGHLIGHT BOX */}
                      {utr ? (
                        <div className="mt-2 p-2.5 bg-surface-card border border-brand-primary/40 rounded-xl flex items-center justify-between gap-2 shadow-xs">
                          <div className="min-w-0">
                            <span className="text-[9px] font-black text-content-muted uppercase tracking-wider block">Bank UTR / Transaction Reference</span>
                            <span className="font-mono font-black text-xs text-brand-primary block truncate select-all">{utr}</span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(utr, `utr_${idx}`, 'UTR Number')}
                            className="px-3 py-1.5 bg-brand-primary text-white hover:bg-brand-primary/90 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-xs flex-shrink-0"
                          >
                            {copiedKey === `utr_${idx}` ? <Check className="w-3.5 h-3.5 text-status-success" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedKey === `utr_${idx}` ? 'Copied' : 'Copy UTR'}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="text-[10px] text-content-muted italic bg-surface-card p-2 rounded-lg border border-border-default">
                          • Direct cash settlement at POS register (No external UTR)
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ORDER & TABLE METADATA GRID */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-surface-card border border-border-default rounded-xl space-y-1">
                <span className="text-[9px] font-black uppercase text-content-muted block">Table Location</span>
                <span className="text-xs font-black text-content-primary block">{tableName ? `Table ${tableName}` : 'Takeout / Direct'}</span>
                <span className="text-[10px] text-content-secondary block">{sectionName || 'Main Dining'}</span>
              </div>

              <div className="p-3 bg-surface-card border border-border-default rounded-xl space-y-1">
                <span className="text-[9px] font-black uppercase text-content-muted block">Order Type & Source</span>
                <span className="text-xs font-black text-content-primary capitalize block">{orderType.replace(/_/g, ' ')}</span>
                <span className="text-[10px] text-content-secondary capitalize block">{orderSource.replace(/_/g, ' ')}</span>
              </div>

              <div className="p-3 bg-surface-card border border-border-default rounded-xl space-y-1 col-span-2 sm:col-span-1">
                <span className="text-[9px] font-black uppercase text-content-muted block">Order Ref Number</span>
                <span className="text-xs font-black font-mono text-brand-primary block">#{primaryOrder.orderNumber || '1'}</span>
                <span className="text-[10px] text-content-secondary block">{items.length} Total Items</span>
              </div>
            </div>

          </div>
        )}

        {/* ── TAB 2: ITEMIZED RECEIPT (FLUID LIST, NO NESTED SCROLLBAR) ── */}
        {activeTab === 'receipt' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="bg-surface-card border border-border-default rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex justify-between items-center pb-2 border-b border-border-default">
                <span className="font-black text-xs text-content-muted uppercase tracking-wider">Purchased Items</span>
                <span className="text-xs font-bold text-content-secondary">Order #{primaryOrder.orderNumber || '1'}</span>
              </div>

              {/* Natural fluid list — NO inner overflow-y-auto */}
              <div className="divide-y divide-border-default/60">
                {items.map((item: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs hover:bg-surface-bg/40 px-1 rounded-lg transition-colors">
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-content-primary truncate">
                        {item.quantity}× {item.item?.name || item.name || 'Menu Item'}
                      </p>
                      {(item.seatNumber || item.course || item.notes) && (
                        <p className="text-[10px] text-content-muted mt-0.5">
                          {item.course && `Course: ${item.course} · `}
                          {item.seatNumber && `Seat: ${item.seatNumber} · `}
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-content-primary font-mono text-xs flex-shrink-0">
                      {formatCurrency(Number(item.price || item.totalPrice || 0))}
                    </span>
                  </div>
                ))}
              </div>

              {/* FINANCIAL CALCULATION RECEIPT BREAKDOWN */}
              <div className="pt-3 border-t border-border-default space-y-1.5 text-xs bg-surface-bg p-3 rounded-xl border border-border-default">
                <div className="flex justify-between text-content-secondary font-medium">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold text-content-primary">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-content-secondary font-medium">
                  <span>Taxes & GST (5%)</span>
                  <span className="font-mono font-bold text-content-primary">{formatCurrency(taxTotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-status-success font-semibold">
                    <span>Discount</span>
                    <span className="font-mono font-bold">-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                {tipAmount > 0 && (
                  <div className="flex justify-between text-brand-primary font-semibold">
                    <span>Tip</span>
                    <span className="font-mono font-bold">+{formatCurrency(tipAmount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-border-default flex justify-between items-center text-sm font-black">
                  <span className="text-content-primary">Total Paid</span>
                  <span className="text-brand-primary text-lg font-display font-black">{formatCurrency(billTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: CUSTOMER & SESSION ── */}
        {activeTab === 'customer' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="bg-surface-card border border-border-default rounded-2xl p-4 space-y-3 shadow-xs">
              <span className="font-black text-xs text-content-muted uppercase tracking-wider block">Customer Details</span>
              
              {customerName || customerPhone ? (
                <div className="grid grid-cols-2 gap-3 text-xs bg-surface-bg p-3 rounded-xl border border-border-default">
                  <div>
                    <span className="text-[10px] font-bold text-content-muted block">Customer Name</span>
                    <span className="font-bold text-content-primary block">{customerName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-content-muted block">Phone Number</span>
                    <span className="font-mono font-bold text-content-primary block">{customerPhone || 'N/A'}</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-content-muted italic bg-surface-bg p-3 rounded-xl border border-border-default text-center">
                  No explicit customer profile attached to this transaction (Walk-in guest)
                </div>
              )}
            </div>

            <div className="bg-surface-card border border-border-default rounded-2xl p-4 space-y-3 shadow-xs">
              <span className="font-black text-xs text-content-muted uppercase tracking-wider block">Session Information</span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 bg-surface-bg rounded-xl border border-border-default">
                  <span className="text-[10px] font-bold text-content-muted block">Session ID</span>
                  <span className="font-mono font-bold text-content-primary truncate block">#{bill.sessionId?.slice(0, 8) || 'Direct'}</span>
                </div>
                <div className="p-2.5 bg-surface-bg rounded-xl border border-border-default">
                  <span className="text-[10px] font-bold text-content-muted block">Guest Count</span>
                  <span className="font-bold text-content-primary block">{guestCount ? `${guestCount} Guests` : 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: REFUND ACTIONS & DISCREPANCY ── */}
        {activeTab === 'refund' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            
            {/* DOUBLE PAYMENT DISCREPANCY CARD */}
            {(isOverpaid || bill.status === 'payment_discrepancy') && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-2xl text-xs space-y-3 text-amber-900 shadow-xs">
                <div className="flex items-center gap-1.5 font-black text-amber-900 text-sm">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>Double Payment Detected!</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Excess amount collected: <strong>{formatCurrency(overpayment)}</strong>. Select resolution action:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={async () => {
                      const toastId = toast.loading('Initiating online gateway refund...');
                      try {
                        await api.post('/payments/resolve-double-payment', { billId: bill.id, action: 'refund_online', reason: 'Customer refund online' });
                        toast.success('Online refund initiated!', { id: toastId });
                        if (onRefresh) onRefresh();
                        onClose();
                      } catch (err: any) {
                        toast.error(err.response?.data?.message || 'Refund failed', { id: toastId });
                      }
                    }}
                    className="py-2.5 px-3 bg-status-error text-white rounded-xl text-xs font-bold transition-all text-center"
                  >
                    💳 Refund Online Payment
                  </button>
                  <button
                    onClick={async () => {
                      const toastId = toast.loading('Reversing Cash...');
                      try {
                        await api.post('/payments/resolve-double-payment', { billId: bill.id, action: 'keep_online_return_cash', reason: 'Returned cash from drawer' });
                        toast.success('Cash reversed!', { id: toastId });
                        if (onRefresh) onRefresh();
                        onClose();
                      } catch (err: any) {
                        toast.error(err.response?.data?.message || 'Reversal failed', { id: toastId });
                      }
                    }}
                    className="py-2.5 px-3 bg-brand-primary text-white rounded-xl text-xs font-bold transition-all text-center"
                  >
                    💵 Keep Online, Return Cash
                  </button>
                </div>
              </div>
            )}

            {/* REFUND & VOID CONTROL BOX */}
            <div className="bg-surface-card border border-border-default rounded-2xl p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-content-muted uppercase tracking-wider flex items-center gap-1.5">
                  <RefreshCw className="w-4 h-4 text-brand-primary" />
                  Refund Policy & Eligibility
                </span>
                {isWithin24Hours && !isRefunded ? (
                  <span className="text-[10px] font-bold text-status-success bg-status-success-bg px-2.5 py-1 rounded-full border border-status-success/20">
                    {hoursLeft}h Left (24h Window)
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-content-muted bg-surface-elevated px-2.5 py-1 rounded-full border border-border-default">
                    Window Expired (&gt;24h)
                  </span>
                )}
              </div>

              {!isRefunded && isWithin24Hours && !showRefundForm && (
                <button
                  onClick={() => setShowRefundForm(true)}
                  className="w-full py-2.5 bg-status-error-bg text-status-error hover:bg-status-error hover:text-white border border-status-error/30 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <RefreshCw className="w-4 h-4" />
                  {hasOnlinePayment ? 'Initiate Online Gateway Refund' : 'Void & Return Cash'}
                </button>
              )}

              {showRefundForm && !isRefunded && (
                <div className="space-y-2.5 pt-2 border-t border-border-default">
                  <label className="text-xs font-bold text-content-primary block">Specify Reason for Refund:</label>
                  <input
                    type="text"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="e.g. Customer requested gateway refund..."
                    className="w-full ui-input text-xs h-9"
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setShowRefundForm(false)} className="px-3 py-1.5 text-xs font-bold text-content-secondary">
                      Cancel
                    </button>
                    <button
                      onClick={handleInitiateRefund}
                      disabled={isRefunding}
                      className="px-4 py-1.5 bg-status-error text-white rounded-xl text-xs font-bold disabled:opacity-50 shadow-sm"
                    >
                      {isRefunding ? 'Processing...' : 'Confirm Refund'}
                    </button>
                  </div>
                </div>
              )}

              {isRefunded && (
                <div className="p-3 bg-status-error-bg/40 border border-status-error/30 rounded-xl text-xs text-status-error font-bold text-center">
                  ✅ Transaction Marked as Refunded & Voided
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── 4. FOOTER ACTIONS BAR ── */}
        <div className="pt-3 border-t border-border-default flex items-center justify-between gap-3">
          <button
            onClick={() => window.print()}
            className="bg-surface-card hover:bg-surface-elevated text-content-primary border border-border-default px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Printer className="w-4 h-4 text-brand-primary" /> Print Bill Receipt
          </button>

          <button
            onClick={onClose}
            className="bg-brand-primary text-white hover:bg-brand-primary/90 border border-brand-primary px-6 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            Close
          </button>
        </div>

      </div>
    </Modal>
  );
};

export default TransactionDetailModal;
