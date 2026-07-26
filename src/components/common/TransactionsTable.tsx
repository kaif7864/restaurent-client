import React from 'react';
import { 
  Receipt, Clock, CheckCircle, XCircle, 
  CreditCard, Wallet, Eye, RefreshCw, ChevronRight, Hash
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { TableSkeleton } from '@/components/ui/Skeleton';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const StatusChip = ({ status }: { status: string }) => {
  switch (status) {
    case 'paid':
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-success-bg text-status-success border border-status-success/30 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" /> Paid
        </span>
      );
    case 'generated':
    case 'open':
    case 'payment_pending':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-warning-bg text-status-warning border border-status-warning/30 shadow-xs">
          <Clock className="w-3 h-3" /> Pending
        </span>
      );
    case 'refunded':
    case 'reversed':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-error-bg text-status-error border border-status-error/30 shadow-xs">
          <RefreshCw className="w-3 h-3" /> Refunded
        </span>
      );
    case 'voided':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-error-bg text-status-error border border-status-error/30 shadow-xs">
          <XCircle className="w-3 h-3" /> Voided
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black bg-surface-elevated text-content-muted border border-border-default uppercase shadow-xs">
          {status || 'Unknown'}
        </span>
      );
  }
};

const MethodChips = ({ payments, fallbackMethod }: { payments?: any[]; fallbackMethod?: string }) => {
  const methods = Array.from(
    new Set(
      (payments || [])
        .map((p: any) => p.method)
        .filter(Boolean)
    )
  );

  if (methods.length === 0 && fallbackMethod) {
    methods.push(fallbackMethod);
  }
  if (methods.length === 0) {
    methods.push('cash');
  }

  const renderSingle = (method: string) => {
    const m = (method || '').toLowerCase();
    if (m.includes('cash')) {
      return (
        <span key={method} className="inline-flex items-center gap-1 text-[10px] font-bold text-status-success bg-status-success-bg px-2 py-0.5 rounded-md border border-status-success/20">
          <Wallet className="w-3 h-3" /> Cash
        </span>
      );
    }
    if (m.includes('online') || m.includes('cashfree')) {
      return (
        <span key={method} className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded-md border border-brand-primary/20">
          <CreditCard className="w-3 h-3" /> Online
        </span>
      );
    }
    if (m.includes('upi')) {
      return (
        <span key={method} className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
          <CreditCard className="w-3 h-3" /> UPI
        </span>
      );
    }
    return (
      <span key={method} className="inline-flex items-center gap-1 text-[10px] font-bold text-content-secondary bg-surface-elevated px-2 py-0.5 rounded-md border border-border-default capitalize">
        <CreditCard className="w-3 h-3" /> {method}
      </span>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      {methods.map(m => renderSingle(m))}
    </div>
  );
};

// ─── Props ────────────────────────────────────────────────────────────────────
interface TransactionsTableProps {
  bills: any[];
  isLoading: boolean;
  onSelectBill?: (bill: any) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
const TransactionsTable: React.FC<TransactionsTableProps> = ({ bills, isLoading, onSelectBill }) => {
  const getCurrencySymbol = useSettingsStore(s => s.getCurrencySymbol);
  const fmt = (n: number) =>
    `${getCurrencySymbol()}${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  if (isLoading) {
    return (
      <div className="p-6">
        <TableSkeleton />
      </div>
    );
  }

  if (bills.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
        <div className="w-14 h-14 rounded-2xl bg-brand-primary/5 flex items-center justify-center">
          <Receipt className="w-7 h-7 text-brand-primary/30" />
        </div>
        <p className="font-bold text-xs text-content-primary">No Transactions Found</p>
        <p className="text-[11px] text-content-secondary max-w-xs">Billing and settlement records will appear here.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-separate border-spacing-0">

        {/* ─── HEADER ─── */}
        <thead className="bg-surface-bg sticky top-0 z-10">
          <tr>
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Bill Ref
            </th>
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Timestamp
            </th>
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Table / Location
            </th>
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Method & UTR
            </th>
            {/* <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
              Items
            </th> */}
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
              Status
            </th>
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-right whitespace-nowrap">
              Amount
            </th>
            <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>

        {/* ─── BODY ─── */}
        <tbody>
          {bills.map((bill: any, idx: number) => {
            const fallbackMethod = bill.paymentMethod || (bill.metadata as any)?.paymentMethod || 'cash';
            const isPaid = bill.status === 'paid';
            const isVoided = ['voided', 'refunded'].includes(bill.status);
            const createdAt = new Date(bill.createdAt);

            const totalPaid = (bill.payments || []).reduce((acc: number, p: any) => acc + (p.status === 'completed' ? Number(p.amount || 0) : 0), 0);
            const billTotal = Number(bill.total ?? bill.totalAmount ?? 0);
            const isOverpaid = totalPaid > billTotal + 0.01 && billTotal > 0;

            const primaryUtr = (bill.payments || []).find((p: any) => p.transactionId)?.transactionId 
              || (bill.metadata as any)?.cashfreeLinkId 
              || (bill.metadata as any)?.transactionId 
              || null;

            const itemsCount = bill.orders?.[0]?.items?.length || bill.items?.length || 0;

            return (
              <tr
                key={bill.id}
                onClick={() => onSelectBill?.(bill)}
                className={`group cursor-pointer transition-colors duration-150 ${
                  idx % 2 === 0 ? 'bg-surface-card' : 'bg-surface-bg/30'
                } hover:bg-brand-primary/[0.04]`}
              >
                {/* Bill ID */}
                <td className="px-4 py-2.5 border-b border-border-default/60">
                  <span className="font-mono font-black text-[11px] text-brand-primary bg-brand-primary/10 border border-brand-primary/25 px-2 py-0.5 rounded-md">
                    #{bill.id.slice(0, 8).toUpperCase()}
                  </span>
                </td>

                {/* Date & Time */}
                <td className="px-4 py-2.5 border-b border-border-default/60 whitespace-nowrap">
                  <span className="text-[11px] font-bold text-content-primary block">
                    {createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-[10px] text-content-muted font-medium block">
                    {createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </span>
                </td>

                {/* Table / Type */}
                <td className="px-4 py-2.5 border-b border-border-default/60">
                  <span className="text-[11px] font-black text-content-primary block">
                    {bill.session?.table?.name ? `Table ${bill.session.table.name}` : 'Takeout / Direct'}
                  </span>
                  <span className="text-[10px] text-content-muted capitalize">
                    {bill.orders?.[0]?.orderType?.replace(/_/g, ' ') || 'dine in'}
                  </span>
                </td>

                {/* Payment Method & UTR Pill */}
                <td className="px-4 py-2.5 border-b border-border-default/60">
                  <div className="flex flex-col gap-1">
                    <MethodChips payments={bill.payments} fallbackMethod={fallbackMethod} />
                    {primaryUtr && (
                      <span className="font-mono text-[9px] font-bold text-brand-primary bg-brand-primary/5 border border-brand-primary/20 px-1.5 py-0.5 rounded truncate max-w-[140px]" title={`UTR: ${primaryUtr}`}>
                        UTR: {primaryUtr}
                      </span>
                    )}
                  </div>
                </td>

                {/* <td className="px-4 py-2.5 border-b border-border-default/60 text-center">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[11px] text-content-primary bg-surface-elevated border border-border-default px-2.5 py-0.5 rounded-full">
                    {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                  </span>
                </td> */}

                {/* Status */}
                <td className="px-4 py-2.5 border-b border-border-default/60 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <StatusChip status={bill.status} />
                    {isOverpaid && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500/10 text-amber-600 border border-amber-500/30 uppercase animate-pulse">
                        ⚠️ Double Paid
                      </span>
                    )}
                  </div>
                </td>

                {/* Amount */}
                <td className="px-4 py-2.5 border-b border-border-default/60 text-right">
                  <span className={`text-xs font-black font-display tracking-tight ${
                    isVoided ? 'text-content-muted line-through' :
                    isPaid ? 'text-status-success' : 'text-content-primary'
                  }`}>
                    {fmt(bill.total ?? bill.totalAmount)}
                  </span>
                  {isOverpaid && (
                    <span className="block text-[9px] font-bold text-amber-600">
                      Paid: {fmt(totalPaid)}
                    </span>
                  )}
                </td>

                {/* Action */}
                <td className="px-4 py-2.5 border-b border-border-default/60 text-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); onSelectBill?.(bill); }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-surface-elevated hover:bg-brand-primary hover:text-white border border-border-default text-content-secondary transition-all duration-150 shadow-xs group-hover:border-brand-primary/40"
                  >
                    <Eye className="w-3 h-3" /> View
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionsTable;
