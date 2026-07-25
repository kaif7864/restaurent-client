import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';

interface POSCartItemProps {
  item: any;
  tableName: string | null;
  getCurrencySymbol: () => string;
  updateQuantity: (id: string, qty: number) => void;
  updateSeatNumber: (id: string, seat: number) => void;
  updateCourse: (id: string, course: any) => void;
}

export const POSCartItem: React.FC<POSCartItemProps> = ({
  item,
  tableName,
  getCurrencySymbol,
  updateQuantity,
  updateSeatNumber,
  updateCourse
}) => {
  const itemBasePrice = Number(item.menuItem.price);
  const modifiersPrice = item.selectedModifiers?.reduce((sum: number, mod: any) => sum + Number(mod.price), 0) || 0;
  const itemTotalPrice = (itemBasePrice + modifiersPrice) * item.quantity;

  return (
    <div className="flex flex-col p-3 bg-surface-card border border-border-default rounded-xl shadow-sm hover:border-brand-primary/50 transition-colors">
      <div className="flex justify-between items-start gap-2">
        <div className="flex flex-col flex-1">
          <span className="font-medium text-content-primary text-sm line-clamp-2 leading-tight">
            {item.menuItem.name}
          </span>
          {item.selectedModifiers && item.selectedModifiers.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {item.selectedModifiers.map((mod: any, idx: number) => (
                <span key={idx} className="text-[10px] bg-surface-input text-content-secondary px-1.5 py-0.5 rounded border border-border-default">
                  {mod.optionName} {mod.price > 0 && `(+₹${mod.price})`}
                </span>
              ))}
            </div>
          )}
        </div>
        <span className="font-semibold text-content-primary text-sm whitespace-nowrap mt-0.5">
          {getCurrencySymbol()}{itemTotalPrice.toFixed(2)}
        </span>
      </div>
      
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center bg-surface-input rounded-lg border border-border-strong overflow-hidden h-8">
          <button 
            onClick={() => updateQuantity(item.id, item.quantity - 1)} 
            className="w-8 h-full flex items-center justify-center hover:bg-surface-hover hover:text-brand-primary text-content-secondary transition-colors"
          >
            {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-status-error" /> : <Minus className="w-3.5 h-3.5" />}
          </button>
          <span className="w-8 text-center text-sm font-medium text-content-primary border-x border-border-strong flex items-center justify-center bg-surface-card">
            {item.quantity}
          </span>
          <button 
            onClick={() => updateQuantity(item.id, item.quantity + 1)} 
            className="w-8 h-full flex items-center justify-center hover:bg-surface-hover hover:text-brand-primary text-content-secondary transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        
        {/* Options row */}
        <div className="flex items-center justify-between mt-2 gap-2">
          {/* Seat Selector */}
          {tableName && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase font-bold text-content-muted">Seat:</span>
              <select
                value={item.seatNumber || ''}
                onChange={(e) => updateSeatNumber(item.id, Number(e.target.value))}
                className="text-[10px] font-medium bg-surface-input border border-border-strong rounded-md py-1 px-1 focus:outline-none focus:border-brand-primary h-6"
              >
                <option value="">Table</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>
            </div>
          )}

          {/* Course Selector */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-content-muted">Course:</span>
            <select
              value={item.course || 'main'}
              onChange={(e) => updateCourse(item.id, e.target.value as any)}
              className="text-[10px] font-medium bg-surface-input border border-border-strong rounded-md py-1 px-1 focus:outline-none focus:border-brand-primary h-6"
            >
              <option value="starter">Starter</option>
              <option value="main">Main</option>
              <option value="dessert">Dessert</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
