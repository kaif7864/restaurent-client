import React from 'react';
import { ChefHat } from 'lucide-react';
import { OrderSkeleton } from '@/components/ui/Skeleton';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import { useOrderStatus } from './hooks/useOrderStatus';
import { PendingApprovalsList } from './components/PendingApprovalsList';
import { OrderStatusCard, STATUS_CONFIG } from './components/OrderStatusCard';

const OrderStatusPage = () => {
  const { user } = useAuthStore();
  const isOwner = user?.roles?.includes('owner');
  const isManager = isOwner || user?.roles?.includes('manager');

  const {
    loading,
    voidOrderConfirm,
    setVoidOrderConfirm,
    voidItemConfirm,
    setVoidItemConfirm,
    expanded,
    toggleExpanded,
    activeOrders,
    pendingApprovalOrders,
    handleApproveOrder,
    handleRejectOrder,
    handleMarkServed,
    confirmVoidOrder,
    confirmVoidItem
  } = useOrderStatus();

  const [tableFilter, setTableFilter] = React.useState('');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <ChefHat className="w-6 h-6 text-brand-primary" />
            </div>
            Order Status
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">
            Live kitchen status — read only. Updates every 5 seconds.
          </p>
        </div>
        <div className="flex gap-3 bg-surface-card px-4 py-2 rounded-xl border border-border-default shadow-sm text-sm font-semibold">
          {Object.entries(STATUS_CONFIG).map(([, cfg]) => (
            <span key={cfg.label} className="flex items-center gap-1.5 text-content-secondary">
              <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </span>
          ))}
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex items-center gap-3 bg-status-info-bg border border-status-info/20 rounded-xl px-4 py-3 text-status-info text-sm font-medium">
        <span className="text-base">👀</span>
        You are viewing kitchen status in <strong>read-only</strong> mode. Only kitchen staff can update preparation status.
      </div>

      <PendingApprovalsList 
        orders={pendingApprovalOrders}
        isManager={!!isManager}
        onApprove={handleApproveOrder}
        onReject={handleRejectOrder}
      />

      {/* Filter by Table */}
      {activeOrders.length > 0 && (
        <div className="flex items-center gap-3 max-w-4xl bg-surface-card p-3 rounded-xl border border-border-default shadow-sm">
          <span className="text-xs font-bold text-content-secondary uppercase tracking-wider">Filter Table:</span>
          <input 
            type="text" 
            placeholder="Type table name or number..."
            value={tableFilter}
            onChange={(e) => setTableFilter(e.target.value)}
            className="flex-1 ui-input text-xs h-8"
          />
          {tableFilter && (
            <button onClick={() => setTableFilter('')} className="text-xs text-content-muted hover:text-content-primary">
              Clear
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col gap-4 max-w-4xl py-6">
          {[1, 2, 3, 4].map(i => <OrderSkeleton key={i} />)}
        </div>
      ) : activeOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-content-muted">
          <div className="w-24 h-24 rounded-full bg-surface-card border border-border-default flex items-center justify-center mb-4">
            <ChefHat className="w-12 h-12 opacity-20" />
          </div>
          <h2 className="text-xl font-bold text-content-primary">Kitchen is Clear</h2>
          <p className="text-content-secondary mt-1">No active orders at the moment.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-w-4xl">
          {activeOrders
            .filter(o => !tableFilter || (o.table?.name || '').toLowerCase().includes(tableFilter.toLowerCase()))
            .map(order => (
            <OrderStatusCard 
              key={order.id}
              order={order}
              isExpanded={!!expanded[order.id]}
              onToggle={toggleExpanded}
              isOwner={!!isOwner}
              onMarkServed={handleMarkServed}
              onVoidOrder={setVoidOrderConfirm}
              onVoidItem={setVoidItemConfirm}
            />
          ))}
        </div>
      )}

      <Modal isOpen={!!voidOrderConfirm} onClose={() => setVoidOrderConfirm(null)} title="Void Order">
        <div className="p-4 space-y-4">
          <p className="text-content-secondary">Are you sure you want to void this entire order? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="ghost" onClick={() => setVoidOrderConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmVoidOrder}>Void Order</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!voidItemConfirm} onClose={() => setVoidItemConfirm(null)} title="Void Item">
        <div className="p-4 space-y-4">
          <p className="text-content-secondary">Are you sure you want to void this item? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="ghost" onClick={() => setVoidItemConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmVoidItem}>Void Item</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrderStatusPage;
