import React from 'react';
import { Clock, ShoppingBag, CheckCircle, Ban, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export const STATUS_CONFIG = {
  sent:           { label: 'New',            dot: 'bg-status-warning',  badge: 'bg-status-warning-bg text-status-warning border-status-warning/20' },
  preparing:      { label: 'Preparing',      dot: 'bg-status-info',     badge: 'bg-status-info-bg text-status-info border-status-info/20' },
  ready:          { label: 'Kitchen Ready',  dot: 'bg-status-success',  badge: 'bg-status-success-bg text-status-success border-status-success/20' },
  ready_to_serve: { label: 'Ready to Serve', dot: 'bg-brand-primary',   badge: 'bg-brand-primary/10 text-brand-primary border-brand-primary/20' },
} as const;

interface OrderStatusCardProps {
  order: any;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  isOwner: boolean;
  onMarkServed: (id: string) => void;
  onVoidOrder: (id: string) => void;
  onVoidItem: (id: string) => void;
}

export const OrderStatusCard: React.FC<OrderStatusCardProps> = ({
  order,
  isExpanded,
  onToggle,
  isOwner,
  onMarkServed,
  onVoidOrder,
  onVoidItem
}) => {
  const startTime = (order as any).updatedAt || order.createdAt;
  const timeElapsed = Math.floor((Date.now() - new Date(startTime).getTime()) / 60000);
  const isCritical = timeElapsed > 15;
  const relevantItems = order.items.filter((i: any) => ['sent', 'preparing', 'ready', 'ready_to_serve'].includes(i.status));
  const totalQty = relevantItems.reduce((a: number, c: any) => a + c.quantity, 0);
  const label = order.table ? `Table ${order.table.name}` : order.orderType.replace('_', ' ').toUpperCase();

  const overallStatus = relevantItems.every((i: any) => i.status === 'ready_to_serve')
    ? 'ready_to_serve'
    : relevantItems.some((i: any) => i.status === 'sent')
      ? 'sent'
      : relevantItems.some((i: any) => i.status === 'preparing')
        ? 'preparing'
        : 'ready';

  const cfg = STATUS_CONFIG[overallStatus as keyof typeof STATUS_CONFIG];

  return (
    <Card
      noPadding
      className={`shrink-0 flex flex-col border-l-[6px] shadow-sm transition-all duration-200 bg-surface-card cursor-pointer hover:shadow-md ${isCritical ? 'border-l-status-error' : 'border-l-brand-primary'}`}
      onClick={() => onToggle(order.id)}
    >
      <div className="p-4 flex justify-between items-center bg-surface-elevated">
        <div className="flex items-center gap-6">
          <div className="min-w-[130px]">
            <h3 className="font-bold text-lg text-content-primary">{label}</h3>
            <p className="text-xs font-semibold text-content-muted uppercase tracking-wider mt-0.5">
              Order #{order.id.slice(0, 6)}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-surface-bg px-3 py-1.5 rounded-lg border border-border-default text-sm font-semibold text-content-primary">
            <ShoppingBag className="w-4 h-4 text-brand-primary" />
            {totalQty} Items
          </div>
          <span className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold ${cfg.badge}`}>
            <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
            {cfg.label}
          </span>
          
          {overallStatus === 'ready_to_serve' && (
            <button
              onClick={(e) => { e.stopPropagation(); onMarkServed(order.id); }}
              className="bg-brand-primary text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-all flex items-center gap-1 ml-2"
            >
              <CheckCircle className="w-4 h-4" /> Served
            </button>
          )}
          {isOwner && (
            <button
              onClick={(e) => { e.stopPropagation(); onVoidOrder(order.id); }}
              className="bg-status-error text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-all flex items-center gap-1 ml-2"
            >
              <Ban className="w-4 h-4" /> Void
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border ${isCritical ? 'bg-status-error-bg text-status-error border-status-error/20 animate-pulse' : 'bg-surface-bg text-content-primary border-border-default'}`}>
            <Clock className="w-4 h-4" />
            {timeElapsed} min
          </div>
          <div className="text-content-muted bg-surface-bg p-1.5 rounded-full border border-border-default">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div
          className="border-t border-border-default bg-surface-bg/30 p-4"
          onClick={e => e.stopPropagation()}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {relevantItems.map((item: any) => {
              const s = STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG];
              return (
                <div key={item.id} className="p-4 rounded-xl border border-border-default bg-surface-card shadow-sm flex items-center gap-4">
                  <div className={`font-bold text-lg min-w-[2.5rem] h-[2.5rem] flex items-center justify-center rounded-lg border ${s?.badge || 'bg-surface-elevated border-border-default text-content-muted'}`}>
                    {item.quantity}x
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold text-base ${['ready', 'ready_to_serve'].includes(item.status) ? 'line-through text-content-muted' : 'text-content-primary'}`}>
                      {item.item.name}
                    </p>
                    {item.notes && (
                      <p className="text-xs text-status-error font-medium mt-1 bg-status-error-bg inline-block px-2 py-0.5 rounded border border-status-error/10">
                        📝 {item.notes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {s && (
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border whitespace-nowrap ${s.badge}`}>
                        {s.label}
                      </span>
                    )}
                    {isOwner && item.status === 'sent' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onVoidItem(item.id); }}
                        className="text-status-error hover:bg-status-error-bg p-2 rounded-lg transition-colors border border-transparent hover:border-status-error/30"
                        title="Void Item"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};
