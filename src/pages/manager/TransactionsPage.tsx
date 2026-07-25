import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Receipt, Search, Filter, Download, DollarSign, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import TransactionsTable from '@/components/common/TransactionsTable';

const TransactionsPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<string>('');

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
    if (dateFilter && !bill.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  const totalRevenue = filteredBills.reduce((acc: number, b: any) => acc + Number(b.totalAmount || 0), 0);
  const paidCount = filteredBills.filter((b: any) => b.status === 'paid').length;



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
                rows.push(`"${b.id}","${b.status}",${b.totalAmount},"${new Date(b.createdAt).toLocaleString()}"`);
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4 p-4">
          <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-content-muted uppercase">Total Revenue</p>
            <p className="text-xl font-black text-content-primary">₹{totalRevenue.toFixed(2)}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="w-10 h-10 rounded-xl bg-status-success-bg flex items-center justify-center text-status-success">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-content-muted uppercase">Paid Bills</p>
            <p className="text-xl font-black text-status-success">{paidCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="w-10 h-10 rounded-xl bg-surface-elevated flex items-center justify-center text-content-secondary">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-content-muted uppercase">Total Bills</p>
            <p className="text-xl font-black text-content-primary">{filteredBills.length}</p>
          </div>
        </Card>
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
        <TransactionsTable bills={filteredBills} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default TransactionsPage;
