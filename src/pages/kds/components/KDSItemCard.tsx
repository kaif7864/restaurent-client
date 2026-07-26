import React from 'react';
import { BookOpen, PlayCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { OrderItem } from '../hooks/useKDS';

interface KDSItemCardProps {
  orderId: string;
  item: OrderItem;
  canPrepItems: boolean;
  isExpo: boolean;
  updating: string | null;
  setSelectedRecipeItem: (item: any) => void;
  updateItemStatus: (orderId: string, itemId: string, status: string) => void;
}

export const KDSItemCard: React.FC<KDSItemCardProps> = ({
  orderId,
  item,
  canPrepItems,
  isExpo,
  updating,
  setSelectedRecipeItem,
  updateItemStatus
}) => {
  const isItemUpdating = updating === item.id;

  return (
    <div className="p-4 rounded-xl border border-border-default bg-surface-card shadow-sm group hover:border-brand-primary/30 transition-colors flex flex-col justify-between">
      <div className="flex items-start gap-4">
        <div className={`font-bold text-lg min-w-[2.5rem] h-[2.5rem] flex items-center justify-center rounded-lg shadow-sm border ${
          item.status === 'sent' ? 'bg-status-warning-bg text-status-warning border-status-warning/20' : 
          item.status === 'preparing' ? 'bg-status-info-bg text-status-info border-status-info/20' : 
          'bg-status-success-bg text-status-success border-status-success/20'
        }`}>
          {item.quantity}x
        </div>
        
        <div className="flex-1 pt-0.5">
          <div className="flex items-center gap-2">
            <p className={`font-semibold text-base ${item.status === 'ready' ? 'text-content-muted line-through' : 'text-content-primary'}`}>
              {item.item.name}
            </p>
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedRecipeItem(item); }}
              className="p-1 text-content-muted hover:text-brand-primary transition-colors bg-surface-elevated rounded border border-border-default hover:border-brand-primary/50"
              title="View Recipe"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>
          </div>
          {item.notes && item.status !== 'ready' && (
            <p className="text-sm text-status-error font-medium mt-1.5 bg-status-error-bg inline-block px-2.5 py-1 rounded-md border border-status-error/10">
              📝 {item.notes}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2 mt-4 pt-4 border-t border-border-default">
        {item.status === 'sent' && canPrepItems && (
          <button 
            onClick={() => updateItemStatus(orderId, item.id, 'preparing')}
            disabled={isItemUpdating}
            className={`flex-1 flex items-center justify-center gap-2 border text-content-primary rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-95 py-2 ${
              isItemUpdating 
                ? 'bg-status-info/10 border-status-info/30 cursor-wait opacity-80' 
                : 'bg-surface-elevated border-border-strong hover:bg-status-info hover:text-white hover:border-status-info'
            }`}
          >
            {isItemUpdating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-status-info" />
                <span>Starting...</span>
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4" />
                <span>Start Prep</span>
              </>
            )}
          </button>
        )}
        {item.status === 'preparing' && canPrepItems && (
          <button 
            onClick={() => updateItemStatus(orderId, item.id, 'ready')}
            disabled={isItemUpdating}
            className={`flex-1 flex items-center justify-center gap-2 bg-brand-primary text-white rounded-lg text-sm font-semibold transition-all shadow-md active:scale-95 py-2 ${
              isItemUpdating ? 'opacity-70 cursor-wait' : 'hover:brightness-110'
            }`}
          >
            {isItemUpdating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Updating...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Ready</span>
              </>
            )}
          </button>
        )}
        {item.status === 'ready' && canPrepItems && (
          <div className="flex-1 flex items-center justify-center gap-2 bg-status-success-bg text-status-success rounded-lg text-sm font-bold border border-status-success/20 py-2">
            <CheckCircle2 className="w-4 h-4" /> Ready for Expo
          </div>
        )}
        {isExpo && (
          <div className="flex-1 flex items-center justify-center gap-2 py-2">
            <span className={`text-sm font-bold ${item.status === 'ready' ? 'text-status-success' : 'text-status-warning'}`}>
              {item.status === 'ready' ? 'Ready at Station' : 'Not Ready'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
