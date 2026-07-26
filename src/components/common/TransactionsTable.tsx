import React from 'react';
import {
  Receipt, Clock, CheckCircle, XCircle,
  CreditCard, Wallet, Eye, RefreshCw, ChevronRight
} from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';
import { useSettingsStore } from '@/stores/settingsStore';
import { TableSkeleton } from '@/components/ui/Skeleton';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const StatusChip = ({ status }: { status: string }) => {
  switch (status) {
    case 'paid':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-status-success-bg text-status-success border border-status-success/25">
          <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" /> Paid
        </span>
      );
    case 'generated':
    case 'open':
    case 'payment_pending':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-status-warning-bg text-status-warning border border-status-warning/25">
          <Clock className="w-3 h-3" /> Pending
        </span>
      );
    case 'refunded':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-primary/10 text-brand-primary border border-brand-primary/25">
          <RefreshCw className="w-3 h-3" /> Refunded
        </span>
      );
    case 'voided':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-status-error-bg text-status-error border border-status-error/25">
          <XCircle className="w-3 h-3" /> Voided
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-surface-elevated text-content-muted border border-border-default uppercase">
          {status || 'Unknown'}
        </span>
      );
  }
};

const MethodChip = ({ method }: { method: string }) => {
  const m = (method || '').toLowerCase();
  if (m.includes('cash')) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-status-success">
        <Wallet className="w-3.5 h-3.5" /> Cash
      </span>
    );
  }
  if (m.includes('online') || m.includes('cashfree')) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-primary">
        <CreditCard className="w-3.5 h-3.5" /> Cashfree
      </span>
    );
  }
  if (m.includes('upi')) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-secondary">
        <CreditCard className="w-3.5 h-3.5" /> UPI
      </span>
    );
  }
  if (m.includes('card')) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-content-secondary">
        <CreditCard className="w-3.5 h-3.5" /> Card
      </span>
    );
  }
  return (
    <span className="text-[11px] font-semibold text-content-muted capitalize">{method || '—'}</span>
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
        <div className="w-16 h-16 rounded-2xl bg-brand-primary/5 flex items-center justify-center">
          <Receipt className="w-8 h-8 text-brand-primary/30" />
        </div>
        <p className="font-bold text-sm text-content-primary">No Transactions Found</p>
        <p className="text-xs text-content-secondary max-w-xs">Completed and pending billing records will appear here.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-separate border-spacing-0">

        {/* ─── HEADER ─── */}
        <thead>
          <tr className="bg-surface-bg">
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Bill Ref
            </th>
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Date & Time
            </th>
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Table / Type
            </th>
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
              Method
            </th>
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
              Status
            </th>
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-right whitespace-nowrap">
              Amount
            </th>
            <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>

        {/* ─── BODY ─── */}
        <tbody>
          {bills.map((bill: any, idx: number) => {
            const method = bill.payments?.[0]?.method || bill.paymentMethod || 'online';
            const isPaid = bill.status === 'paid';
            const isVoided = ['voided', 'refunded'].includes(bill.status);
            const createdAt = new Date(bill.createdAt);

            return (
              <tr
                key={bill.id}
                onClick={() => onSelectBill?.(bill)}
                className={`group cursor-pointer transition-colors duration-150 ${
                  idx % 2 === 0 ? 'bg-surface-card' : 'bg-surface-bg/40'
                } hover:bg-brand-primary/5`}
              >
                {/* Bill ID */}
                <td className="px-5 py-3.5 border-b border-border-default/60">
                  <span className="font-mono font-bold text-xs text-brand-primary tracking-wide">
                    #{bill.id.slice(0, 8).toUpperCase()}
                  </span>
                </td>

                {/* Date & Time */}
                <td className="px-5 py-3.5 border-b border-border-default/60 whitespace-nowrap">
                  <span className="text-xs font-semibold text-content-primary">
                    {createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-[11px] text-content-muted ml-1.5">
                    {createdAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </span>
                </td>

                {/* Table / Type */}
                <td className="px-5 py-3.5 border-b border-border-default/60">
                  <span className="text-xs font-bold text-content-primary block">
                    {bill.session?.table?.name ? `Table ${bill.session.table.name}` : 'Takeout / POS'}
                  </span>
                  <span className="text-[11px] text-content-muted capitalize">
                    {bill.orders?.[0]?.orderType?.replace(/_/g, ' ') || 'dine in'}
                  </span>
                </td>

                {/* Payment Method */}
                <td className="px-5 py-3.5 border-b border-border-default/60">
                  <MethodChip method={method} />
                </td>

                {/* Status */}
                <td className="px-5 py-3.5 border-b border-border-default/60 text-center">
                  <StatusChip status={bill.status} />
                </td>

                {/* Amount */}
                <td className="px-5 py-3.5 border-b border-border-default/60 text-right">
                  <span className={`text-sm font-black font-display tracking-tight ${
                    isVoided ? 'text-content-muted line-through' :
                    isPaid ? 'text-status-success' : 'text-content-primary'
                  }`}>
                    {fmt(bill.total ?? bill.totalAmount)}
                  </span>
                </td>

                {/* Action */}
                <td className="px-5 py-3.5 border-b border-border-default/60 text-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); onSelectBill?.(bill); }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-surface-elevated hover:bg-brand-primary hover:text-white border border-border-default text-content-secondary transition-all duration-200 shadow-xs group-hover:border-brand-primary/40"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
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
