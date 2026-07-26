import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Receipt, Search, Filter, Download, DollarSign, CheckCircle, TrendingUp, XCircle, Calendar, X, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import TransactionsTable from '@/components/common/TransactionsTable';
import TransactionDetailModal from '@/components/modals/TransactionDetailModal';
import { useSettingsStore } from '@/stores/settingsStore';
import { useSocket } from '@/hooks/useSocket';

const TransactionsPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getCurrencySymbol = useSettingsStore(s => s.getCurrencySymbol);

  const { data: bills = [], isLoading, refetch } = useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await api.get('/bills');
      return res.data.data;
    }
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    toast.success('Transactions refreshed!');
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Real-time Socket Listener
  useSocket(() => {
    refetch();
  });

  const filteredBills = bills.filter((bill: any) => {
    if (statusFilter !== 'all' && bill.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchesId = bill.id.toLowerCase().includes(q);
      const matchesTable = bill.session?.table?.name?.toLowerCase().includes(q);
      const matchesOrderNum = bill.orders?.some((o: any) => 
        (o.orderNumber && String(o.orderNumber).toLowerCase().includes(q)) || 
        (o.id && o.id.toLowerCase().includes(q))
      );
      const matchesUtr = bill.payments?.some((p: any) => p.transactionId && p.transactionId.toLowerCase().includes(q));
      if (!matchesId && !matchesTable && !matchesOrderNum && !matchesUtr) return false;
    }
    if (dateFilter && !bill.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  // Financial Metrics
  const totalRevenue = filteredBills
    .filter((b: any) => !['voided', 'refunded'].includes(b.status))
    .reduce((acc: number, b: any) => acc + Number(b.total ?? b.totalAmount ?? 0), 0);
  const paidCount    = filteredBills.filter((b: any) => b.status === 'paid').length;
  const voidedCount  = filteredBills.filter((b: any) => ['voided', 'refunded'].includes(b.status)).length;

  const fmt = (n: number) => `${getCurrencySymbol()}${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="flex flex-col gap-3 h-[calc(100vh-80px)] overflow-hidden">

      {/* ── COMPACT HEADER ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 flex-shrink-0">
        <div>
          <h1 className="text-xl font-black text-content-primary font-display flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shadow-xs">
              <Receipt className="w-4 h-4 text-brand-primary" />
            </div>
            Transactions History
            <span className="text-[10px] font-bold text-content-muted bg-surface-elevated px-2 py-0.5 rounded-full border border-border-default font-mono">
              {filteredBills.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            title="Refresh Transactions"
            className="h-9 w-9 bg-surface-card border border-border-default hover:bg-surface-elevated text-content-secondary hover:text-brand-primary rounded-xl flex items-center justify-center transition-all shadow-xs active:scale-90 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-primary' : ''}`} />
          </button>

          {/* Sleek Custom Date Control */}
          <div className="relative flex items-center">
            <div className="absolute left-3 pointer-events-none text-brand-primary">
              <Calendar className="w-3.5 h-3.5" />
            </div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-8 pr-7 py-1.5 h-9 bg-surface-card border border-border-default rounded-xl text-xs font-bold text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition-all shadow-xs cursor-pointer"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter('')}
                title="Clear Date Filter"
                className="absolute right-2.5 p-0.5 rounded-full hover:bg-surface-elevated text-content-muted hover:text-status-error transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Premium Export CSV Button */}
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
            className="h-9 px-3.5 bg-brand-primary/10 border border-brand-primary/30 text-brand-primary hover:bg-brand-primary hover:text-white rounded-xl font-extrabold text-xs shadow-xs transition-all duration-150 flex items-center gap-2 active:scale-95 group cursor-pointer"
          >
            <Download className="w-4 h-4 text-brand-primary group-hover:text-white transition-colors" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* ── COMPACT SUMMARY STAT STRIP ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-status-success/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-status-success/10 border border-status-success/20 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-4 h-4 text-status-success" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Total Revenue</p>
            <p className="text-lg font-black text-content-primary font-display truncate">{fmt(totalRevenue)}</p>
          </div>
        </Card>

        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-status-success/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-status-success-bg border border-status-success/20 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-4 h-4 text-status-success" />
          </div>
          <div>
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Paid Bills</p>
            <p className="text-lg font-black text-status-success font-display">{paidCount}</p>
          </div>
        </Card>

        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-brand-primary/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center flex-shrink-0">
            <Receipt className="w-4 h-4 text-brand-primary" />
          </div>
          <div>
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Total Transactions</p>
            <p className="text-lg font-black text-content-primary font-display">{filteredBills.length}</p>
          </div>
        </Card>

        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-status-error/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-status-error-bg border border-status-error/20 flex items-center justify-center flex-shrink-0">
            <XCircle className="w-4 h-4 text-status-error" />
          </div>
          <div>
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Voided / Refunded</p>
            <p className="text-lg font-black text-status-error font-display">{voidedCount}</p>
          </div>
        </Card>
      </div>

      {/* ── TABLE CONTAINER (ZERO OUTER SCROLLBAR) ── */}
      <div className="bg-surface-card rounded-2xl border border-border-default shadow-card overflow-hidden flex flex-col flex-1 min-h-0">

        {/* Search & Status Filter Bar */}
        <div className="p-3 border-b border-border-default flex flex-col md:flex-row gap-2 bg-surface-elevated flex-shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-content-muted" />
            <input
              type="text"
              placeholder="Search by Bill Ref, UTR number, or Table..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-surface-card border border-border-default rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-primary transition-colors shadow-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
            <span className="text-[9px] font-black text-content-muted uppercase tracking-wider mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Filter:
            </span>
            {['all', 'paid', 'generated', 'payment_discrepancy', 'voided'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                  statusFilter === status
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'bg-surface-card text-content-secondary border border-border-default hover:bg-surface-hover'
                }`}
              >
                {status.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Table — scrollable interior ONLY */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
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
