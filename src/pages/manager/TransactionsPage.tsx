import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Receipt, Search, Filter, Download, DollarSign, CheckCircle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import TransactionsTable from '@/components/common/TransactionsTable';
import TransactionDetailModal from '@/components/modals/TransactionDetailModal';
import { APP_CONFIG } from '@/config/app.config';
import { useSettingsStore } from '@/stores/settingsStore';

const TransactionsPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedBill, setSelectedBill] = useState<any>(null);

  const getCurrencySymbol = useSettingsStore(s => s.getCurrencySymbol);

  const { data: bills = [], isLoading, refetch } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await api.get('/bills');
      return res.data.data;
    }
  });

  const filteredBills = bills.filter((bill: any) => {
    if (statusFilter !== 'all' && bill.status !== statusFilter) return false;
    if (search && !bill.id.toLowerCase().includes(search.toLowerCase())) return false;
    if (dateFilter && !bill.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  // Only count paid bills in revenue — exclude voided/refunded
  const totalRevenue = filteredBills
    .filter((b: any) => !['voided', 'refunded'].includes(b.status))
    .reduce((acc: number, b: any) => acc + Number(b.total ?? b.totalAmount ?? 0), 0);
  const paidCount    = filteredBills.filter((b: any) => b.status === 'paid').length;
  const voidedCount  = filteredBills.filter((b: any) => ['voided', 'refunded'].includes(b.status)).length;

  const fmt = (n: number) => `${getCurrencySymbol()}${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="flex flex-col gap-6 h-full">

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-content-primary font-display flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-brand-primary" />
            </div>
            Transactions History
          </h1>
          <p className="text-sm text-content-secondary mt-1">All billing & payment records for your restaurant</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="ui-input text-xs h-9 font-semibold"
          />
          <button
            onClick={() => {
              const rows = ['BillID,Status,TotalAmount,CreatedAt'];
              filteredBills.forEach((b: any) => {
                rows.push(`"${b.id}","${b.status}",${b.total ?? b.totalAmount ?? 0},"${new Date(b.createdAt).toLocaleString()}"`);
              });
              const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
            }}
            className="ui-button ui-button-md bg-surface-card border border-border-default text-content-primary hover:bg-surface-elevated font-bold text-xs"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* ── SUMMARY CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-status-success/10 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-5 h-5 text-status-success" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Total Revenue</p>
            <p className="text-xl font-black text-content-primary font-display truncate">{fmt(totalRevenue)}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-status-success-bg flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-5 h-5 text-status-success" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Paid Bills</p>
            <p className="text-xl font-black text-status-success font-display">{paidCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-surface-elevated flex items-center justify-center flex-shrink-0">
            <Receipt className="w-5 h-5 text-content-secondary" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Total Bills</p>
            <p className="text-xl font-black text-content-primary font-display">{filteredBills.length}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-status-error-bg/60 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-status-error" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Voided / Refunded</p>
            <p className="text-xl font-black text-status-error font-display">{voidedCount}</p>
          </div>
        </Card>
      </div>

      {/* ── TABLE SECTION ── */}
      <div className="bg-surface-card rounded-2xl border border-border-default shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">

        {/* Filters Bar */}
        <div className="p-4 border-b border-border-default flex flex-col sm:flex-row gap-3 bg-surface-bg flex-shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input
              type="text"
              placeholder="Search by Bill ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-input border border-border-strong rounded-xl text-sm focus:outline-none focus:border-brand-primary transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-content-muted" />
            {['all', 'paid', 'generated', 'voided'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${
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

        {/* Table — scrollable area */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          <TransactionsTable bills={filteredBills} isLoading={isLoading} onSelectBill={setSelectedBill} />
        </div>
      </div>

      <TransactionDetailModal
        isOpen={!!selectedBill}
        onClose={() => setSelectedBill(null)}
        bill={selectedBill}
        onRefresh={refetch}
      />
    </div>
  );
};

export default TransactionsPage;
