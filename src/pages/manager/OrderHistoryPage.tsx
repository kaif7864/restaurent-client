import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { 
  ClipboardList, Search, Filter, Eye, CheckCircle, 
  XCircle, Clock, Download, TrendingUp, ShoppingBag, AlertTriangle, ChefHat
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import OrderDetailModal from '@/components/modals/OrderDetailModal';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'paid':
    case 'served':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-status-success-bg text-status-success border border-status-success/25">
          <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" />
          {status.toUpperCase()}
        </span>
      );
    case 'new':
    case 'preparing':
    case 'ready':
    case 'ready_to_serve':
    case 'sent':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-brand-primary/10 text-brand-primary border border-brand-primary/25">
          <ChefHat className="w-3 h-3" /> {status.replace(/_/g, ' ').toUpperCase()}
        </span>
      );
    case 'pending_approval':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-status-warning-bg text-status-warning border border-status-warning/25 animate-pulse">
          <Clock className="w-3 h-3" /> PENDING
        </span>
      );
    case 'voided':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-status-error-bg text-status-error border border-status-error/25">
          <XCircle className="w-3 h-3" /> VOIDED
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-surface-elevated text-content-muted border border-border-default uppercase">
          {status || 'UNKNOWN'}
        </span>
      );
  }
};

const OrderHistoryPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState<string>('');

  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const fmt = (n: number) =>
    `${getCurrencySymbol()}${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ['order-history'],
    queryFn: async () => {
      const res = await api.get('/orders/history');
      return res.data.data;
    }
  });

  const filteredOrders = orders.filter((order: any) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (search && !(
      (order.orderNumber || '').toLowerCase().includes(search.toLowerCase()) || 
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      (order.table?.name || '').toLowerCase().includes(search.toLowerCase())
    )) return false;
    if (dateFilter && !order.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  // Financial Metrics
  const totalValue = filteredOrders
    .filter((o: any) => o.status !== 'voided')
    .reduce((acc: number, o: any) => acc + Number(o.total || 0), 0);
  const servedCount = filteredOrders.filter((o: any) => ['paid', 'served'].includes(o.status)).length;
  const voidedCount = filteredOrders.filter((o: any) => o.status === 'voided').length;

  return (
    <div className="flex flex-col gap-6 h-full">

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-black text-content-primary font-display flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-brand-primary" />
            </div>
            Order History
          </h1>
          <p className="text-sm text-content-secondary mt-1">Full audit log & item breakdown of all orders</p>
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
              const rows = ['OrderNo,Type,Status,Total,CreatedAt'];
              filteredOrders.forEach((o: any) => {
                rows.push(`"${o.orderNumber || o.id}","${o.orderType}","${o.status}",${o.total},"${new Date(o.createdAt).toLocaleString()}"`);
              });
              const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `order_history_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
            }}
            className="ui-button ui-button-md bg-surface-card border border-border-default text-content-primary hover:bg-surface-elevated font-bold text-xs"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* ── SUMMARY STAT CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-shrink-0">
        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-brand-primary/10 flex items-center justify-center flex-shrink-0">
            <ShoppingBag className="w-5 h-5 text-brand-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Total Orders</p>
            <p className="text-xl font-black text-content-primary font-display">{filteredOrders.length}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-status-success/10 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-status-success" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Gross Order Value</p>
            <p className="text-xl font-black text-content-primary font-display truncate">{fmt(totalValue)}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-status-success-bg flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-5 h-5 text-status-success" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Served / Paid</p>
            <p className="text-xl font-black text-status-success font-display">{servedCount}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border border-border-default hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-2xl bg-status-error-bg/60 flex items-center justify-center flex-shrink-0">
            <XCircle className="w-5 h-5 text-status-error" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider">Voided Orders</p>
            <p className="text-xl font-black text-status-error font-display">{voidedCount}</p>
          </div>
        </Card>
      </div>

      {/* ── TABLE CONTAINER ── */}
      <div className="bg-surface-card rounded-2xl border border-border-default shadow-sm overflow-hidden flex flex-col flex-1 min-h-0">
        
        {/* Filters Bar */}
        <div className="p-4 border-b border-border-default flex flex-col sm:flex-row gap-3 bg-surface-bg flex-shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input 
              type="text" 
              placeholder="Search by Order # or Table..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-input border border-border-strong rounded-xl text-sm focus:outline-none focus:border-brand-primary transition-colors"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
            <Filter className="w-4 h-4 text-content-muted mr-1" />
            {['all', 'served', 'paid', 'preparing', 'pending_approval', 'voided'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${
                  statusFilter === status 
                    ? 'bg-brand-primary text-white shadow-sm' 
                    : 'bg-surface-input text-content-secondary hover:bg-surface-hover'
                }`}
              >
                {status.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Table */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead className="bg-surface-bg sticky top-0 z-10">
              <tr>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
                  Order Ref
                </th>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
                  Date & Time
                </th>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
                  Table / Type
                </th>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
                  Items
                </th>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
                  Status
                </th>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-right whitespace-nowrap">
                  Total
                </th>
                <th className="px-5 py-3 text-[10px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-6">
                    <TableSkeleton />
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-content-muted">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <ClipboardList className="w-12 h-12 opacity-20 text-brand-primary" />
                      <p className="font-bold text-sm text-content-primary">No Orders Found</p>
                      <p className="text-xs text-content-secondary">Try clearing search or filter parameters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order: any, idx: number) => {
                  const createdAt = new Date(order.createdAt || Date.now());
                  const isVoided = order.status === 'voided';
                  const itemsCount = order.items?.length || 0;

                  return (
                    <tr 
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`group cursor-pointer transition-colors duration-150 ${
                        idx % 2 === 0 ? 'bg-surface-card' : 'bg-surface-bg/40'
                      } hover:bg-brand-primary/5`}
                    >
                      {/* Order Reference */}
                      <td className="px-5 py-3.5 border-b border-border-default/60">
                        <span className="font-mono font-bold text-xs text-brand-primary tracking-wide bg-brand-primary/5 border border-brand-primary/20 px-2 py-0.5 rounded-md">
                          #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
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
                          {order.table?.name ? `Table ${order.table.name}` : 'Takeout / Direct POS'}
                        </span>
                        <span className="text-[11px] text-content-muted capitalize">
                          {order.orderType?.replace(/_/g, ' ') || 'dine in'}
                        </span>
                      </td>

                      {/* Items Count Badge */}
                      <td className="px-5 py-3.5 border-b border-border-default/60 text-center">
                        <span className="inline-flex items-center gap-1 font-extrabold text-xs text-content-primary bg-surface-elevated border border-border-default px-2.5 py-0.5 rounded-full">
                          {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3.5 border-b border-border-default/60 text-center">
                        {getStatusBadge(order.status)}
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-3.5 border-b border-border-default/60 text-right">
                        <span className={`text-sm font-black font-display tracking-tight ${
                          isVoided ? 'text-content-muted line-through' : 'text-content-primary'
                        }`}>
                          {fmt(order.total)}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-3.5 border-b border-border-default/60 text-center">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-surface-elevated hover:bg-brand-primary hover:text-white border border-border-default text-content-secondary transition-all duration-200 shadow-xs group-hover:border-brand-primary/40"
                          title="View Complete Order Breakdown"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Complete Order Details Modal */}
      <OrderDetailModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        onRefresh={refetch}
      />
    </div>
  );
};

export default OrderHistoryPage;
