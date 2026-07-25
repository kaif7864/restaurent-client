import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface CustomerMenuItemCardProps {
  item: any;
  cartQuantity: number;
  updateCart: (id: string, delta: number) => void;
}

export const CustomerMenuItemCard: React.FC<CustomerMenuItemCardProps> = ({ item, cartQuantity, updateCart }) => {
  return (
    <div className="bg-surface-card rounded-2xl p-3 flex gap-3 border border-border-default shadow-sm hover:shadow-md transition-shadow">
      <div className="w-24 h-24 bg-surface-elevated rounded-xl flex items-center justify-center overflow-hidden shrink-0">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl">🍲</span>
        )}
      </div>
      <div className="flex-1 flex flex-col justify-between py-1">
        <div>
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-content-primary leading-tight pr-2">{item.name}</h3>
            <div className={`w-3 h-3 rounded-full border shrink-0 flex items-center justify-center ${item.type === 'veg' ? 'border-status-success' : 'border-status-error'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${item.type === 'veg' ? 'bg-status-success' : 'bg-status-error'}`} />
            </div>
          </div>
          <p className="text-xs text-content-secondary mt-1 line-clamp-2">{item.description}</p>
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-content-primary">₹{item.price}</span>

          {cartQuantity > 0 ? (
            <div className="flex items-center gap-3 bg-brand-primary text-white rounded-lg p-1 shadow-sm">
              <button onClick={() => updateCart(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded">
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-medium text-sm w-3 text-center">{cartQuantity}</span>
              <button onClick={() => updateCart(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded">
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => updateCart(item.id, 1)}
              className="px-4 py-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg text-sm font-semibold transition-colors"
            >
              ADD
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
