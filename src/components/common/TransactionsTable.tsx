import React from 'react';
import { Receipt, Clock, CheckCircle, XCircle } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';
import { TableSkeleton } from '@/components/ui/Skeleton';

const formatCurrency = (amount: number) => {
  return `${APP_CONFIG.currencySymbol}${Number(amount).toFixed(2)}`;
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'paid':
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-status-success-bg text-status-success border border-status-success/20 flex items-center gap-1"><CheckCircle className="w-3 h-3"/> Paid</span>;
    case 'open':
    case 'generated':
    case 'payment_pending':
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-status-warning-bg text-status-warning border border-status-warning/20 flex items-center gap-1"><Clock className="w-3 h-3"/> Pending</span>;
    case 'voided':
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-status-error-bg text-status-error border border-status-error/20 flex items-center gap-1"><XCircle className="w-3 h-3"/> Voided</span>;
    default:
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-surface-input text-content-secondary uppercase">{status}</span>;
  }
};

interface TransactionsTableProps {
  bills: any[];
  isLoading: boolean;
}

const TransactionsTable: React.FC<TransactionsTableProps> = ({ bills, isLoading }) => {
  return (
    <div className="flex-1 overflow-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-content-muted uppercase bg-surface-elevated sticky top-0 z-10 shadow-sm font-bold">
          <tr>
            <th className="px-6 py-4">Bill ID / Date</th>
            <th className="px-6 py-4">Table / Type</th>
            <th className="px-6 py-4 text-right">Amount</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Payment Method</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={5} className="px-6 py-4">
                <TableSkeleton />
              </td>
            </tr>
          ) : bills.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center text-content-muted flex flex-col items-center">
                <Receipt className="w-12 h-12 opacity-20 mb-3" />
                <p>No transactions found.</p>
              </td>
            </tr>
          ) : (
            bills.map((bill: any) => {
              const paymentMethod = bill.payments?.[0]?.method || '-';
              return (
                <tr key={bill.id} className="border-b border-border-default hover:bg-surface-hover/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-mono text-xs font-bold text-content-primary truncate w-24" title={bill.id}>
                      #{bill.id.split('-')[0]}
                    </div>
                    <div className="text-[11px] text-content-secondary mt-1">
                      {new Date(bill.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-content-primary">
                      {bill.session?.table?.name || 'Takeout/Delivery'}
                    </div>
                    <div className="text-xs text-content-secondary capitalize">
                      {bill.orders?.[0]?.orderType?.replace('_', ' ') || 'Order'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="font-black text-content-primary text-base">
                      {formatCurrency(bill.total)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(bill.status)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize font-medium text-content-secondary">{paymentMethod}</span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionsTable;
