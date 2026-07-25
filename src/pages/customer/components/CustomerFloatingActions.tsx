import React from 'react';
import { ShoppingCart, Clock } from 'lucide-react';

interface CustomerFloatingActionsProps {
  activeOrder: any;
  view: string;
  cartItemCount: number;
  cartTotal: number;
  setView: (view: any) => void;
}

export const CustomerFloatingActions: React.FC<CustomerFloatingActionsProps> = ({
  activeOrder,
  view,
  cartItemCount,
  cartTotal,
  setView
}) => {
  return (
    <>
      {/* Floating Active Order Button (if they navigated back to menu) */}
      {activeOrder && view === 'menu' && (
        <div className={`fixed ${cartItemCount > 0 ? 'bottom-24' : 'bottom-6'} left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] z-10`}>
          <button
            onClick={() => setView('status')}
            className="w-full bg-surface-elevated border border-brand-primary text-brand-primary rounded-2xl p-3 flex items-center justify-between shadow-lg transition-all"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="font-semibold text-sm">View Active Order</span>
            </div>
            <span>→</span>
          </button>
        </div>
      )}

      {/* Floating Cart Button */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] z-20">
          <button
            onClick={() => setView('cart')}
            className="w-full bg-brand-primary text-white rounded-2xl p-4 flex items-center justify-between shadow-lg hover:bg-brand-secondary transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-white text-brand-primary w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shadow-sm">
                  {cartItemCount}
                </span>
              </div>
              <span className="font-semibold text-sm">{cartItemCount} items</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">₹{cartTotal}</span>
              <span>→</span>
            </div>
          </button>
        </div>
      )}
    </>
  );
};
