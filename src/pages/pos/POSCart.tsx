import React from 'react';
import { usePOSStore } from '@/stores/posStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/components/ui/Button';
import { Minus, Plus, Trash2, Receipt, AlertCircle } from 'lucide-react';
import api from '@/services/api';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import TableSelectorModal from '@/components/modals/TableSelectorModal';
import toast from 'react-hot-toast';

const POSCart = () => {
  const { cart, getSubtotal, getTax, getTotal, updateQuantity, updateSeatNumber, updateCourse, clearCart, orderType, setOrderType } = usePOSStore();
  const [loading, setLoading] = React.useState(false);
  const [isTableModalOpen, setIsTableModalOpen] = React.useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const tableId = searchParams.get('tableId');
  const tableName = searchParams.get('tableName');
  const sessionId = searchParams.get('sessionId');
  const isManager = user?.roles?.includes('owner') || user?.roles?.includes('manager');
  
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const taxRate = useSettingsStore(state => state.settings?.taxRate ?? 5) / 100;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (orderType === 'dine_in' && !tableId) {
      setIsTableModalOpen(true);
      return;
    }
    setLoading(true);
    try {
      await api.post('/orders', {
        tableId,
        sessionId,
        orderType,
        initialStatus: isManager ? 'sent' : 'pending_approval',
        items: cart.map(c => ({
          itemId: c.menuItem.id,
          quantity: c.quantity,
          notes: c.notes,
          seatNumber: c.seatNumber,
          course: c.course || 'main',
          metadata: c.selectedModifiers ? { modifiers: c.selectedModifiers } : undefined
        }))
      });
      clearCart();
      if (isManager) {
        toast.success('Order successfully sent to kitchen!', { duration: 4000 });
      } else {
        toast.success('Order submitted for Manager Approval!', { duration: 4000 });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-surface-bg border-l border-border-default relative">
      {/* Top Section: Order Type */}
      <div className="p-4 bg-surface-card border-b border-border-default z-10 shadow-sm flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-content-primary font-display">Current Order</h2>
          {tableName && (
            <span className="px-2.5 py-1 text-xs font-bold bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded-md">
              Table: {tableName}
            </span>
          )}
        </div>
        <div className="flex gap-2 mt-3">
          {(['dine_in', 'takeout', 'delivery'] as const).map(type => (
            <button 
              key={type}
              onClick={() => setOrderType(type)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${
                orderType === type 
                ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/20' 
                : 'bg-surface-input text-content-secondary hover:bg-surface-hover hover:text-content-primary'
              }`}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Middle Section: Cart Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-content-muted">
            <Receipt className="w-16 h-16 mb-4 opacity-10" />
            <p className="text-sm">Your cart is empty.</p>
            <p className="text-xs mt-1">Select items from the menu to start.</p>
          </div>
        ) : 
          cart.map(item => {
            const itemBasePrice = Number(item.menuItem.price);
            const modifiersPrice = item.selectedModifiers?.reduce((sum, mod) => sum + Number(mod.price), 0) || 0;
            const itemTotalPrice = (itemBasePrice + modifiersPrice) * item.quantity;
            
            return (
            <div key={item.id} className="flex flex-col p-3 bg-surface-card border border-border-default rounded-xl shadow-sm hover:border-brand-primary/50 transition-colors">
              <div className="flex justify-between items-start gap-2">
                <div className="flex flex-col flex-1">
                  <span className="font-medium text-content-primary text-sm line-clamp-2 leading-tight">
                    {item.menuItem.name}
                  </span>
                  {item.selectedModifiers && item.selectedModifiers.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {item.selectedModifiers.map((mod, idx) => (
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
          })
        }
      </div>

      {/* Bottom Section: Totals & Checkout */}
      <div className="p-5 bg-surface-card border-t border-border-default space-y-3 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between text-sm text-content-secondary">
          <span>Subtotal</span>
          <span>{getCurrencySymbol()}{getSubtotal().toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-content-secondary">
          <span>Tax ({(taxRate * 100).toFixed(1)}%)</span>
          <span>{getCurrencySymbol()}{getTax().toFixed(2)}</span>
        </div>
        
        <div className="h-px bg-border-strong my-1"></div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm font-semibold text-content-primary uppercase tracking-wider">Total</span>
          <span className="text-xl font-bold text-brand-primary">{getCurrencySymbol()}{getTotal().toFixed(2)}</span>
        </div>

        {tableId && !isManager && (
          <div className="flex items-start gap-2 mt-2 p-2.5 bg-status-warning-bg border border-status-warning/20 rounded-lg text-status-warning text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p>This order will be sent to the manager for review before going to the kitchen.</p>
          </div>
        )}

        <Button 
          className="w-full mt-4 h-12 text-base font-semibold shadow-brand-primary/30"
          disabled={cart.length === 0}
          isLoading={loading}
          onClick={handlePlaceOrder}
        >
          {isManager ? 'Send to Kitchen' : 'Send for Approval'}
        </Button>
      </div>

      <TableSelectorModal 
        isOpen={isTableModalOpen} 
        onClose={() => setIsTableModalOpen(false)} 
        onSelect={(id, name) => {
          setIsTableModalOpen(false);
          // Update URL to preserve selection
          const params = new URLSearchParams(searchParams);
          params.set('tableId', id);
          params.set('tableName', name);
          navigate(`/pos?${params.toString()}`);
        }} 
      />
    </div>
  );
};

export default POSCart;
