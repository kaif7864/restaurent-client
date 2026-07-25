import React from 'react';
import { ShieldAlert, Ban, CheckCircle, Clock } from 'lucide-react';

interface PendingApprovalsListProps {
  orders: any[];
  isManager: boolean;
  onApprove: (order: any) => void;
  onReject: (order: any) => void;
}

export const PendingApprovalsList: React.FC<PendingApprovalsListProps> = ({ orders, isManager, onApprove, onReject }) => {
  if (orders.length === 0) return null;

  return (
    <div className="max-w-4xl bg-status-warning-bg/50 border border-status-warning rounded-xl p-4 mb-6 shadow-sm">
      <div className="flex items-center gap-2 text-status-warning mb-4 border-b border-status-warning/20 pb-3">
        <ShieldAlert className="w-6 h-6" />
        <h2 className="text-lg font-bold">Pending Approvals ({orders.length})</h2>
      </div>
      
      <div className="grid gap-4">
        {orders.map(order => {
          const pendingItems = order.items.filter((i: any) => i.status === 'pending_approval');
          const label = order.table ? `Table ${order.table.name}` : order.orderType.replace('_', ' ').toUpperCase();
          
          return (
            <div key={order.id} className="bg-surface-card rounded-lg p-4 border border-border-default shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="font-bold text-content-primary">{label}</h3>
                <p className="text-xs font-semibold text-content-muted mt-1 uppercase">Order #{order.id.slice(0, 6)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {pendingItems.map((item: any) => (
                    <div key={item.id} className="flex items-center bg-surface-bg border border-border-default rounded-md overflow-hidden shadow-sm">
                      <span className="bg-surface-elevated px-2 py-1 text-xs font-bold text-content-primary border-r border-border-default">
                        {item.quantity}x
                      </span>
                      <span className="px-2 py-1 text-xs font-medium text-content-secondary">
                        {item.item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              {isManager ? (
                <div className="flex gap-2">
                  <button 
                    onClick={() => onReject(order)}
                    className="shrink-0 bg-surface-elevated text-status-error border border-border-default px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-status-error/10 transition-colors"
                  >
                    <Ban className="w-4 h-4" />
                    Reject
                  </button>
                  <button 
                    onClick={() => onApprove(order)}
                    className="shrink-0 bg-brand-primary text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm hover:bg-brand-secondary transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve & Send
                  </button>
                </div>
              ) : (
                <div className="shrink-0 bg-surface-elevated border border-status-warning/30 text-status-warning px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm">
                  <Clock className="w-4 h-4 animate-pulse" />
                  Waiting for Manager
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  );
};
