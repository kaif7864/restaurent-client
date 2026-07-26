import React from 'react';
import { useCustomerMenu } from './hooks/useCustomerMenu';
import { ShoppingCart, LogOut, Search, Plus, Minus, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { CustomerStatusView } from './components/CustomerStatusView';
import { CustomerReceiptView } from './components/CustomerReceiptView';
import { CustomerRejectedView } from './components/CustomerRejectedView';
import { CustomerExpiredView } from './components/CustomerExpiredView';
import { CustomerCartView } from './components/CustomerCartView';

interface CustomerMenuProps {
  tableId: string;
  customerSession: { name: string; phone: string; token: string };
  onLogout: () => void;
}

const CustomerMenuSkeleton = () => (
  <div className="space-y-4 animate-pulse">
    {[1, 2, 3, 4, 5].map((n) => (
      <div key={n} className="bg-surface-card rounded-2xl p-3 flex gap-3 border border-border-default shadow-xs">
        <div className="w-24 h-24 bg-surface-input rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2.5 py-1">
          <div className="h-4 bg-surface-input rounded-md w-3/4" />
          <div className="h-3 bg-surface-input rounded-md w-1/2" />
          <div className="h-3 bg-surface-input rounded-md w-1/4" />
          <div className="h-7 bg-surface-input rounded-lg w-24 mt-2" />
        </div>
      </div>
    ))}
  </div>
);

const CustomerMenu: React.FC<CustomerMenuProps> = ({ tableId, customerSession, onLogout }) => {
  const {
    categories,
    menuItems,
    isLoading,
    activeCategory,
    setActiveCategory,
    filterType,
    setFilterType,
    searchQuery,
    setSearchQuery,
    cart,
    view,
    setView,
    activeOrder,
    setActiveOrder,
    ignoredVoidedOrdersRef,
    receiptOrder,
    waiterCooldown,
    setWaiterCooldown,
    billCooldown,
    setBillCooldown,
    filteredItems,
    cartTotal,
    cartItemCount,
    updateCart,
    placeOrder,
    isPlacingOrder
  } = useCustomerMenu(tableId, customerSession);

  // ─── CART VIEW ───────────────────────────────────────────────────────────────
  if (view === 'cart') {
    return (
      <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative">
        <div className="bg-brand-primary text-white p-4 sticky top-0 z-10 shadow-md">
          <div className="flex items-center gap-3">
            <button onClick={() => setView('menu')} className="text-white hover:text-white/80">
              ← Back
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
                        <span className="text-2xl">🍲</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-content-primary leading-tight">{item.name}</h3>
                      <p className="text-sm text-brand-primary font-medium">₹{item.price}</p>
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
                  <span>₹{cartTotal}</span>
                </div>
                <div className="flex justify-between text-content-secondary text-sm">
                  <span>Taxes (5%)</span>
                  <span>₹{Math.round(cartTotal * 0.05)}</span>
                </div>
                <div className="flex justify-between text-content-primary font-bold text-lg pt-2 border-t border-border-default">
                  <span>Total</span>
                  <span>₹{cartTotal + Math.round(cartTotal * 0.05)}</span>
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
              className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-secondary transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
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
  }

  // ─── STATUS VIEW ─────────────────────────────────────────────────────────────
  if (view === 'status') {
    return (
      <CustomerStatusView
        activeOrder={activeOrder}
        setView={setView as (view: string) => void}
        tableId={tableId}
        customerSession={customerSession}
        waiterCooldown={waiterCooldown}
        billCooldown={billCooldown}
        setWaiterCooldown={setWaiterCooldown}
        setBillCooldown={setBillCooldown}
      />
    );
  }

  // ─── RECEIPT VIEW ────────────────────────────────────────────────────────────
  if (view === 'receipt' && receiptOrder) {
    return (
      <CustomerReceiptView
        receiptOrder={receiptOrder}
        customerSession={customerSession}
        tableId={tableId}
        onLogout={onLogout}
      />
    );
  }

  // ─── REJECTED VIEW ───────────────────────────────────────────────────────────
  if (view === 'rejected' && activeOrder) {
    return (
      <CustomerRejectedView
        activeOrder={activeOrder}
        ignoredVoidedOrdersRef={ignoredVoidedOrdersRef}
        setActiveOrder={setActiveOrder}
        setView={setView as (view: string) => void}
        onLogout={onLogout}
      />
    );
  }

  // ─── EXPIRED VIEW ────────────────────────────────────────────────────────────
  if (view === 'expired') {
    return <CustomerExpiredView onLogout={onLogout} />;
  }

  // ─── MENU VIEW (DEFAULT) ─────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-surface-bg flex flex-col max-w-md mx-auto shadow-2xl relative pb-24">
      {/* Sticky Header Wrapper */}
      <div className="sticky top-0 z-20 flex flex-col">
        {/* Header */}
        <div className="bg-brand-primary text-white p-4 shadow-md z-10 relative">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h1 className="text-xl font-display font-bold">Savory</h1>
              <p className="text-xs text-white/80 font-medium tracking-wider uppercase">Table {tableId.slice(0,4)} • {customerSession.name}</p>
            </div>
            <button onClick={onLogout} className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <input 
              type="text" 
              placeholder="Search delicious food..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/20 border border-white/30 rounded-xl py-2 pl-9 pr-4 text-sm text-white placeholder:text-white/60 focus:outline-none focus:bg-white/30 transition-colors"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white border-b border-border-default shadow-sm z-0 relative">
          <div className="flex overflow-x-auto p-3 gap-2 custom-scrollbar hide-scrollbar">
          {['All', ...Array.from(new Set(categories.map(c => c.name)))].map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat 
                  ? 'bg-brand-primary text-white shadow-md' 
                  : 'bg-surface-elevated text-content-secondary hover:bg-surface-input'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      </div>

      {/* Filters */}
      <div className="flex justify-center gap-4 py-3 bg-surface-bg">
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="radio" checked={filterType === 'all'} onChange={() => setFilterType('all')} className="accent-brand-primary" /> All
        </label>
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="radio" checked={filterType === 'veg'} onChange={() => setFilterType('veg')} className="accent-status-success" /> <span className="text-status-success">Veg</span>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="radio" checked={filterType === 'non-veg'} onChange={() => setFilterType('non-veg')} className="accent-status-error" /> <span className="text-status-error">Non-Veg</span>
        </label>
      </div>

      {/* Menu Items */}
      <div className="p-4 space-y-4">
        {isLoading ? (
          <CustomerMenuSkeleton />
        ) : filteredItems.length === 0 ? (
          <div className="text-center text-content-secondary py-16 space-y-2">
            <span className="text-4xl block">🍲</span>
            <p className="font-bold text-sm text-content-primary">No items found</p>
            <p className="text-xs text-content-muted">Try searching for something else or change category.</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className="bg-surface-card rounded-2xl p-3 flex gap-3 border border-border-default shadow-sm hover:shadow-md transition-shadow">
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
                  
                  {cart[item.id] ? (
                    <div className="flex items-center gap-3 bg-brand-primary text-white rounded-lg p-1 shadow-sm">
                      <button onClick={() => updateCart(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white/20 rounded">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-medium text-sm w-3 text-center">{cart[item.id]}</span>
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
          ))
        )}
      </div>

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
    </div>
  );
};

export default CustomerMenu;
