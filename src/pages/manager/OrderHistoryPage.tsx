import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { ClipboardList, Search, Filter, ChefHat, Eye, CheckCircle, XCircle, Clock, Download } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';
import Modal from '@/components/ui/Modal';

const formatCurrency = (amount: number) => {
  return `${APP_CONFIG.currencySymbol}${Number(amount).toFixed(2)}`;
};

const OrderHistoryPage = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState<string>('');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['order-history'],
    queryFn: async () => {
      const res = await api.get('/orders/history');
      return res.data.data;
    }
  });

  const filteredOrders = orders.filter((order: any) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (search && !(order.orderNumber.toLowerCase().includes(search.toLowerCase()) || order.id.includes(search))) return false;
    if (dateFilter && !order.createdAt.startsWith(dateFilter)) return false;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
      case 'served':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-status-success-bg text-status-success border border-status-success/20 flex items-center gap-1"><CheckCircle className="w-3 h-3"/> {status}</span>;
      case 'new':
      case 'preparing':
      case 'ready':
      case 'ready_to_serve':
      case 'sent':
      case 'pending_approval':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-status-warning-bg text-status-warning border border-status-warning/20 flex items-center gap-1"><Clock className="w-3 h-3"/> {status}</span>;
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
            <ClipboardList className="w-6 h-6 text-brand-primary" />
            Order History
          </h1>
          <p className="text-sm text-content-secondary mt-1">View full details of all historical orders</p>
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
                rows.push(`"${o.orderNumber}","${o.orderType}","${o.status}",${o.total},"${new Date(o.createdAt).toLocaleString()}"`);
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

      <div className="bg-surface-card rounded-2xl border border-border-default shadow-sm overflow-hidden flex flex-col h-[calc(100vh-180px)]">
        
        {/* Filters */}
        <div className="p-4 border-b border-border-default flex flex-col sm:flex-row gap-4 bg-surface-bg">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input 
              type="text" 
              placeholder="Search by Order No..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-input border border-border-strong rounded-xl text-sm focus:outline-none focus:border-brand-primary"
            />
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-hide">
            <Filter className="w-4 h-4 text-content-muted mr-1" />
            {['all', 'paid', 'served', 'voided', 'new', 'preparing'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-colors ${
                  statusFilter === status 
                  ? 'bg-brand-primary text-white shadow-sm' 
                  : 'bg-surface-input text-content-secondary hover:bg-surface-hover'
                }`}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-content-muted uppercase bg-surface-elevated sticky top-0 z-10 shadow-sm font-bold">
              <tr>
                <th className="px-6 py-4">Order No / Date</th>
                <th className="px-6 py-4">Table / Type</th>
                <th className="px-6 py-4 text-center">Items</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-content-muted">Loading orders...</td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-content-muted flex flex-col items-center">
                    <ClipboardList className="w-12 h-12 opacity-20 mb-3" />
                    <p>No orders found.</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order: any) => (
                  <tr key={order.id} className="border-b border-border-default hover:bg-surface-hover/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm font-bold text-content-primary">
                        #{order.orderNumber || order.id.slice(0, 8).toUpperCase()}
                      </div>
                      <div className="text-[11px] text-content-secondary mt-1">
                        {new Date(order.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-content-primary">
                        {order.table?.name || 'No Table'}
                      </div>
                      <div className="text-xs text-content-secondary capitalize mt-0.5">
                        {order.orderType.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="font-bold text-content-primary bg-surface-input px-2 py-1 rounded-md">
                        {order.items?.length || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="font-black text-content-primary text-base">
                        {formatCurrency(order.total)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 bg-brand-primary/10 text-brand-primary rounded-lg hover:bg-brand-primary hover:text-white transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Order #${selectedOrder?.orderNumber || selectedOrder?.id?.slice(0, 8).toUpperCase()}`}>
        {selectedOrder && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 bg-surface-input p-4 rounded-xl border border-border-default">
              <div>
                <p className="text-[10px] uppercase font-bold text-content-muted">Type / Table</p>
                <p className="font-bold text-content-primary">{selectedOrder.orderType.replace('_', ' ').toUpperCase()} • {selectedOrder.table?.name || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-content-muted">Status</p>
                <div className="mt-1 flex justify-end">{getStatusBadge(selectedOrder.status)}</div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-sm text-content-primary mb-3 uppercase tracking-wider">Order Items</h3>
              <div className="space-y-3">
                {selectedOrder.items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-start p-3 bg-surface-bg border border-border-default rounded-xl">
                    <div className="flex-1">
                      <p className="font-bold text-content-primary flex items-center gap-2">
                        <span className="text-brand-primary">{item.quantity}x</span> {item.item?.name || 'Unknown Item'}
                      </p>
                      {item.notes && <p className="text-xs text-status-warning mt-1 italic">Note: {item.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-content-primary">{formatCurrency(item.totalPrice)}</p>
                      <p className="text-[10px] text-content-muted mt-1 uppercase">{item.status.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-brand-primary/5 p-4 rounded-xl border border-brand-primary/20 space-y-2">
              <div className="flex justify-between text-sm font-medium text-content-secondary">
                <span>Subtotal</span>
                <span>{formatCurrency(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-content-secondary">
                <span>Tax</span>
                <span>{formatCurrency(selectedOrder.taxTotal)}</span>
              </div>
              <div className="h-px bg-brand-primary/20 my-2"></div>
              <div className="flex justify-between text-base font-black text-brand-primary">
                <span>Total Amount</span>
                <span>{formatCurrency(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrderHistoryPage;
