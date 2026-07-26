import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { 
  ClipboardList, Search, Filter, Eye, CheckCircle, 
  XCircle, Clock, Download, TrendingUp, ShoppingBag, ChefHat,
  Printer, QrCode, CreditCard, Wallet, Calendar, Utensils, X, RefreshCw
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import OrderDetailModal from '@/components/modals/OrderDetailModal';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';

// ── Status Badge Renderer ──────────────────────────────────────────────────
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'paid':
    case 'served':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-success-bg text-status-success border border-status-success/30 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" />
          {status.toUpperCase()}
        </span>
      );
    case 'preparing':
    case 'ready':
    case 'ready_to_serve':
    case 'sent':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-brand-primary/10 text-brand-primary border border-brand-primary/30 shadow-xs">
          <ChefHat className="w-3 h-3" /> {status.replace(/_/g, ' ').toUpperCase()}
        </span>
      );
    case 'pending_approval':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-warning-bg text-status-warning border border-status-warning/30 animate-pulse shadow-xs">
          <Clock className="w-3 h-3" /> PENDING
        </span>
      );
    case 'voided':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-status-error-bg text-status-error border border-status-error/30 shadow-xs">
          <XCircle className="w-3 h-3" /> VOIDED
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black bg-surface-elevated text-content-muted border border-border-default uppercase shadow-xs">
          {status || 'ACTIVE'}
        </span>
      );
  }
};

// ── Payment / Source Chip Renderer ─────────────────────────────────────────
const getOrderSourceBadge = (order: any) => {
  const isQr = order.source === 'customer_qr' || order.metadata?.isGuestApp;
  const isTakeout = order.orderType === 'takeout' || order.orderType === 'delivery';

  if (isQr) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black bg-brand-primary/10 text-brand-primary border border-brand-primary/20">
        <QrCode className="w-2.5 h-2.5" /> QR Order
      </span>
    );
  }
  if (isTakeout) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black bg-purple-500/10 text-purple-600 border border-purple-500/20 capitalize">
        🛍️ {order.orderType}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-surface-elevated text-content-secondary border border-border-default">
      🍽️ Dine-in
    </span>
  );
};

const OrderHistoryPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    toast.success('Order history refreshed!');
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const filteredOrders = orders.filter((order: any) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (typeFilter !== 'all') {
      if (typeFilter === 'qr' && order.source !== 'customer_qr' && !order.metadata?.isGuestApp) return false;
      if (typeFilter === 'dine_in' && order.orderType !== 'dine_in') return false;
      if (typeFilter === 'takeout' && order.orderType !== 'takeout' && order.orderType !== 'delivery') return false;
    }
    if (search && !(
      (order.orderNumber || '').toLowerCase().includes(search.toLowerCase()) || 
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      (order.table?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (order.items || []).some((i: any) => (i.item?.name || i.name || '').toLowerCase().includes(search.toLowerCase()))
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
    <div className="flex flex-col gap-3 h-[calc(100vh-80px)] overflow-hidden">

      {/* ── COMPACT HEADER BANNER ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 flex-shrink-0">
        <div>
          <h1 className="text-xl font-black text-content-primary font-display flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shadow-xs">
              <ClipboardList className="w-4 h-4 text-brand-primary" />
            </div>
            Order History
            <span className="text-[10px] font-bold text-content-muted bg-surface-elevated px-2 py-0.5 rounded-full border border-border-default font-mono">
              {filteredOrders.length}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            title="Refresh Orders"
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
              const rows = ['OrderNo,Type,Status,Items,Total,CreatedAt'];
              filteredOrders.forEach((o: any) => {
                const itemSummary = (o.items || []).map((i: any) => `${i.quantity}x ${i.item?.name || i.name}`).join('; ');
                rows.push(`"${o.orderNumber || o.id}","${o.orderType}","${o.status}","${itemSummary}",${o.total},"${new Date(o.createdAt).toLocaleString()}"`);
              });
              const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `order_history_${new Date().toISOString().split('T')[0]}.csv`;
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
        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-brand-primary/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center flex-shrink-0">
            <ShoppingBag className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Total Orders</p>
            <p className="text-lg font-black text-content-primary font-display">{filteredOrders.length}</p>
          </div>
        </Card>

        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-status-success/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-status-success-bg border border-status-success/20 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-4 h-4 text-status-success" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Gross Order Value</p>
            <p className="text-lg font-black text-content-primary font-display truncate">{fmt(totalValue)}</p>
          </div>
        </Card>

        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-status-success/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-status-success-bg border border-status-success/20 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-4 h-4 text-status-success" />
          </div>
          <div>
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Served / Paid</p>
            <p className="text-lg font-black text-status-success font-display">{servedCount}</p>
          </div>
        </Card>

        <Card className="p-2.5 flex items-center gap-3 border border-border-default hover:border-status-error/40 transition-all shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-status-error-bg border border-status-error/20 flex items-center justify-center flex-shrink-0">
            <XCircle className="w-4 h-4 text-status-error" />
          </div>
          <div>
            <p className="text-[9px] font-black text-content-muted uppercase tracking-wider">Voided Orders</p>
            <p className="text-lg font-black text-status-error font-display">{voidedCount}</p>
          </div>
        </Card>
      </div>

      {/* ── ZERO-OUTER-SCROLL TABLE CONTAINER ── */}
      <div className="bg-surface-card rounded-2xl border border-border-default shadow-card overflow-hidden flex flex-col flex-1 min-h-0">
        
        {/* Filters & Search Control Bar */}
        <div className="p-3 border-b border-border-default flex flex-col md:flex-row gap-2 bg-surface-elevated flex-shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-content-muted" />
            <input 
              type="text" 
              placeholder="Search order #, table name, or dish items..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-surface-card border border-border-default rounded-xl text-xs font-semibold focus:outline-none focus:border-brand-primary transition-colors shadow-xs"
            />
          </div>
          
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
            <span className="text-[9px] font-black text-content-muted uppercase tracking-wider mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Filter:
            </span>

            {['all', 'served', 'paid', 'preparing', 'pending_approval', 'voided'].map(status => (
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

        {/* Interior Table Scroll ONLY */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead className="bg-surface-bg sticky top-0 z-10">
              <tr>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
                  Order Ref
                </th>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
                  Timestamp
                </th>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default whitespace-nowrap">
                  Table / Source
                </th>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
                  Items
                </th>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
                  Status
                </th>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-right whitespace-nowrap">
                  Total
                </th>
                <th className="px-4 py-2.5 text-[9px] font-black text-content-muted uppercase tracking-widest border-b border-border-default text-center whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8">
                    <TableSkeleton />
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-content-muted">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-brand-primary/5 flex items-center justify-center">
                        <Utensils className="w-6 h-6 text-brand-primary/30" />
                      </div>
                      <p className="font-bold text-xs text-content-primary">No Matching Orders Found</p>
                      <p className="text-[11px] text-content-secondary max-w-xs">Adjust search keywords or status filter.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order: any, idx: number) => {
                  const createdAt = new Date(order.createdAt || Date.now());
                  const isVoided = order.status === 'voided';
                  const itemsList = order.items || [];

                  const itemPreviewText = itemsList.length > 0
                    ? itemsList.map((i: any) => `${i.quantity}× ${i.item?.name || i.name || 'Item'}`).join(', ')
                    : 'No items';

                  return (
                    <tr 
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`group cursor-pointer transition-all duration-150 ${
                        idx % 2 === 0 ? 'bg-surface-card' : 'bg-surface-bg/30'
                      } hover:bg-brand-primary/[0.04]`}
                    >
                      {/* Order Reference */}
                      <td className="px-4 py-2.5 border-b border-border-default/60">
                        <span className="font-mono font-black text-[11px] text-brand-primary bg-brand-primary/10 border border-brand-primary/25 px-2 py-0.5 rounded-md">
                          #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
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

                      {/* Table / Source */}
                      <td className="px-4 py-2.5 border-b border-border-default/60">
                        <div className="space-y-0.5">
                          <span className="text-[11px] font-black text-content-primary block">
                            {order.table?.name ? `Table ${order.table.name}` : 'Takeout / Direct'}
                          </span>
                          <div>
                            {getOrderSourceBadge(order)}
                          </div>
                        </div>
                      </td>

                      {/* Item Count */}
                      <td className="px-4 py-2.5 border-b border-border-default/60 text-center">
                        <span className="inline-flex items-center gap-1 font-extrabold text-[11px] text-content-primary bg-surface-elevated border border-border-default px-2.5 py-0.5 rounded-full">
                          {itemsList.length} {itemsList.length === 1 ? 'item' : 'items'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-2.5 border-b border-border-default/60 text-center">
                        {getStatusBadge(order.status)}
                      </td>

                      {/* Amount */}
                      <td className="px-4 py-2.5 border-b border-border-default/60 text-right">
                        <span className={`text-xs font-black font-display tracking-tight ${
                          isVoided ? 'text-content-muted line-through' : 'text-content-primary'
                        }`}>
                          {fmt(order.total)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-2.5 border-b border-border-default/60 text-center">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-surface-elevated hover:bg-brand-primary hover:text-white border border-border-default text-content-secondary transition-all duration-150 shadow-xs group-hover:border-brand-primary/40"
                          title="View Complete Breakdown"
                        >
                          <Eye className="w-3 h-3" /> Details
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

      {/* Full Order Details Modal */}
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
