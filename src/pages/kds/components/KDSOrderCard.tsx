import React from 'react';
import { Card } from '@/components/ui/Card';
import { Clock, CheckCircle2, ChevronDown, ChevronUp, ShoppingBag } from 'lucide-react';
import { Order, OrderItem } from '../hooks/useKDS';
import { KDSItemCard } from './KDSItemCard';

interface KDSOrderCardProps {
  order: Order;
  idx: number;
  selectedIndex: number;
  isExpanded: boolean;
  isExpo: boolean;
  canPrepItems: boolean;
  updating: string | null;
  toggleOrder: (id: string) => void;
  setSelectedIndex: (idx: number) => void;
  updateOrderStatus: (id: string, status: string) => void;
  updateItemStatus: (orderId: string, itemId: string, status: string) => void;
  setSelectedRecipeItem: (item: any) => void;
}

export const KDSOrderCard: React.FC<KDSOrderCardProps> = ({
  order,
  idx,
  selectedIndex,
  isExpanded,
  isExpo,
  canPrepItems,
  updating,
  toggleOrder,
  setSelectedIndex,
  updateOrderStatus,
  updateItemStatus,
  setSelectedRecipeItem
}) => {
  const startTime = (order as any).updatedAt || order.createdAt;
  const timeElapsed = Math.floor((new Date().getTime() - new Date(startTime).getTime()) / 60000);
  const isCritical = timeElapsed > 15;
  const isSelected = idx === selectedIndex;
  const relevantItems = order.items.filter((i: OrderItem) => ['sent', 'preparing', 'ready'].includes(i.status));
  const totalQuantity = relevantItems.reduce((acc, curr) => acc + curr.quantity, 0);
  const orderTypeLabel = order.table ? `Table ${order.table.name}` : order.orderType.replace('_', ' ').toUpperCase();

  const isAllReady = relevantItems.length > 0 && relevantItems.every(i => i.status === 'ready');

  return (
    <Card 
      noPadding 
      className={`shrink-0 flex flex-col border-l-[6px] shadow-sm transition-all duration-200 bg-surface-card cursor-pointer hover:shadow-md ${isCritical ? 'border-l-status-error' : 'border-l-brand-primary'} ${isSelected ? 'ring-2 ring-brand-primary' : ''}`}
      onClick={() => { toggleOrder(order.id); setSelectedIndex(idx); }}
    >
      {/* Compact Header (Always Visible) */}
      <div className="p-4 flex justify-between items-center bg-surface-elevated">
        <div className="flex items-center gap-6">
          <div className="min-w-[120px]">
            <h3 className="font-bold text-lg text-content-primary tracking-tight">
              {orderTypeLabel}
            </h3>
            <p className="text-xs font-semibold text-content-muted uppercase tracking-wider mt-0.5">
              Order #{order.id.slice(0, 6)}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-surface-bg px-3 py-1.5 rounded-lg border border-border-default text-content-primary text-sm font-semibold">
            <ShoppingBag className="w-4 h-4 text-brand-primary" />
            {totalQuantity} Items
          </div>
          
          <div className="hidden sm:flex items-center gap-3">
            {/* Quick preview of statuses */}
            {relevantItems.some((i: OrderItem) => i.status === 'sent') && (
              <span className="w-2.5 h-2.5 rounded-full bg-status-warning" title="Has sent items"></span>
            )}
            {relevantItems.some((i: OrderItem) => i.status === 'preparing') && (
              <span className="w-2.5 h-2.5 rounded-full bg-status-info" title="Has preparing items"></span>
            )}
            {relevantItems.some((i: OrderItem) => i.status === 'ready') && (
              <span className="w-2.5 h-2.5 rounded-full bg-status-success" title="Has ready items"></span>
            )}
            {isExpo && isAllReady && (
              <button
                onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'ready_to_serve'); }}
                className="bg-brand-primary text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-all flex items-center gap-1"
              >
                <CheckCircle2 className="w-4 h-4" /> Expedite
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm border ${
            isCritical 
              ? 'bg-status-error-bg text-status-error border-status-error/20 animate-pulse' 
              : 'bg-surface-bg text-content-primary border-border-default'
          }`}>
            <Clock className="w-4 h-4" />
            {timeElapsed} min
          </div>
          <div className="text-content-muted bg-surface-bg p-1.5 rounded-full border border-border-default">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </div>
      </div>

      {/* Dropdown Items (Visible when expanded) */}
      {isExpanded && (
        <div 
          className="border-t border-border-default bg-surface-bg/30 p-4"
          onClick={(e) => e.stopPropagation()} // Prevent toggling when clicking inside
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relevantItems.map((item: OrderItem) => (
              <KDSItemCard 
                key={item.id}
                orderId={order.id}
                item={item}
                canPrepItems={canPrepItems}
                isExpo={isExpo}
                updating={updating}
                setSelectedRecipeItem={setSelectedRecipeItem}
                updateItemStatus={updateItemStatus}
              />
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
