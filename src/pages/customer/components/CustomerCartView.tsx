import React from 'react';
import { Minus, Plus, ShoppingCart, CheckCircle, Loader2 } from 'lucide-react';

interface CustomerCartViewProps {
  cart: Record<string, number>;
  menuItems: any[];
  updateCart: (id: string, delta: number) => void;
  cartItemCount: number;
  cartTotal: number;
  placeOrder: () => void;
  setView: (view: any) => void;
  isPlacingOrder?: boolean;
}

export const CustomerCartView: React.FC<CustomerCartViewProps> = ({
  cart,
  menuItems,
  updateCart,
  cartItemCount,
  cartTotal,
  placeOrder,
  setView,
  isPlacingOrder
}) => {
  return (
      <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative">
        <div className="bg-brand-primary text-white p-4 sticky top-0 z-10 shadow-md">
          <div className="flex items-center gap-3">
            <button onClick={() => setView('menu')} className="text-white hover:text-white/80">
              ΓåÉ Back
            </button>
            <h1 className="text-xl font-display font-bold">Your Cart</h1>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto pb-32">
          {cartItemCount === 0 ? (
            <div className="text-center text-content-secondary mt-20">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Your cart is empty.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(cart).map(([id, qty]) => {
                const item = menuItems.find(i => i.id === id)!;
                return (
                  <div key={id} className="flex items-center gap-3 bg-surface-card p-3 rounded-xl border border-border-default shadow-sm">
                    <div className="text-3xl bg-surface-elevated w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl">≡ƒì▓</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-content-primary leading-tight">{item.name}</h3>
                      <p className="text-sm text-brand-primary font-medium">Γé╣{item.price}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-surface-elevated rounded-lg p-1">
                      <button onClick={() => updateCart(id, -1)} className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm text-content-primary">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-medium text-sm w-4 text-center">{qty}</span>
                      <button onClick={() => updateCart(id, 1)} className="w-7 h-7 flex items-center justify-center bg-brand-primary text-white rounded shadow-sm">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="mt-6 pt-4 border-t border-border-default space-y-2">
                <div className="flex justify-between text-content-secondary text-sm">
                  <span>Subtotal</span>
                  <span>Γé╣{cartTotal}</span>
                </div>
                <div className="flex justify-between text-content-secondary text-sm">
                  <span>Taxes (5%)</span>
                  <span>Γé╣{Math.round(cartTotal * 0.05)}</span>
                </div>
                <div className="flex justify-between text-content-primary font-bold text-lg pt-2 border-t border-border-default">
                  <span>Total</span>
                  <span>Γé╣{cartTotal + Math.round(cartTotal * 0.05)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {cartItemCount > 0 && (
          <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-4 bg-white border-t border-border-default shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20">
            <button 
              onClick={placeOrder}
              disabled={isPlacingOrder}
              className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-secondary transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPlacingOrder ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Placing Order...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" /> Place Order
                </>
              )}
            </button>
          </div>
        )}
      </div>
  );
};
