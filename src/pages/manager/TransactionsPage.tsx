import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Receipt, Search, Filter, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';

const formatCurrency = (amount: number) => {
  return `${APP_CONFIG.currencySymbol}${Number(amount).toFixed(2)}`;
};

const TransactionsPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: bills = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await api.get('/bills');
      return res.data.data;
    }
  });

  const filteredBills = bills.filter((bill: any) => {
    if (statusFilter !== 'all' && bill.status !== statusFilter) return false;
    if (search && !bill.id.includes(search)) return false;
    return true;
  });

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-content-primary font-display flex items-center gap-2">
            <Receipt className="w-6 h-6 text-brand-primary" />
            Transactions History
          </h1>
          <p className="text-sm text-content-secondary mt-1">View all bills and payments across the restaurant</p>
        </div>
      </div>

      <div className="bg-surface-card rounded-2xl border border-border-default shadow-sm overflow-hidden flex flex-col h-[calc(100vh-180px)]">
        
        {/* Filters */}
        <div className="p-4 border-b border-border-default flex flex-col sm:flex-row gap-4 bg-surface-bg">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input 
              type="text" 
              placeholder="Search by Bill ID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-input border border-border-strong rounded-xl text-sm focus:outline-none focus:border-brand-primary"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
            <Filter className="w-4 h-4 text-content-muted mr-1" />
            {['all', 'paid', 'generated'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-colors ${
                  statusFilter === status 
                  ? 'bg-brand-primary text-white shadow-sm' 
                  : 'bg-surface-input text-content-secondary hover:bg-surface-hover'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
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
                  <td colSpan={5} className="px-6 py-8 text-center text-content-muted">Loading transactions...</td>
                </tr>
              ) : filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-content-muted flex flex-col items-center">
                    <Receipt className="w-12 h-12 opacity-20 mb-3" />
                    <p>No transactions found.</p>
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill: any) => {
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
                          {bill.orders[0]?.orderType.replace('_', ' ') || 'Order'}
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
      </div>
    </div>
  );
};

export default TransactionsPage;
