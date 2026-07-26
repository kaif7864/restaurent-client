import React from 'react';
import { usePOSStore } from '@/stores/posStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Button } from '@/components/ui/Button';
import { Receipt, AlertCircle, Scissors } from 'lucide-react';
import api from '@/services/api';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import TableSelectorModal from '@/components/modals/TableSelectorModal';
import toast from 'react-hot-toast';
import { POSCartItem } from './components/POSCartItem';

const POSCart = () => {
  const { cart, getSubtotal, getTax, getTotal, updateQuantity, updateSeatNumber, updateCourse, clearCart, orderType, setOrderType } = usePOSStore();
  const [loading, setLoading] = React.useState(false);
  const [orderNotes, setOrderNotes] = React.useState('');
  const [discountPercent, setDiscountPercent] = React.useState<number>(0);
  const [isSplitMode, setIsSplitMode] = React.useState(false);
  const [splitAssignment, setSplitAssignment] = React.useState<Record<string, 'A' | 'B'>>({});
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

  const isSubmittingRef = React.useRef(false);

  const handlePlaceOrder = async () => {
    if (isSubmittingRef.current || cart.length === 0) return;
    if (orderType === 'dine_in' && !tableId) {
      setIsTableModalOpen(true);
      return;
    }
    isSubmittingRef.current = true;
    setLoading(true);
    try {
      await api.post('/orders', {
        tableId,
        sessionId,
        orderType,
        initialStatus: isManager ? 'sent' : 'pending_approval',
        notes: orderNotes.trim() || undefined,
        discount: discountPercent > 0 ? discountPercent : undefined,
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
      isSubmittingRef.current = false;
    }
  };

  return (
    <div className="h-full flex flex-col bg-surface-bg border-l border-border-default relative">
      {/* Top Section: Order Type */}
      <div className="p-4 bg-surface-card border-b border-border-default z-10 shadow-sm flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-content-primary font-display">Current Order</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSplitMode(!isSplitMode)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
                isSplitMode ? 'bg-brand-primary text-white border-brand-primary shadow-sm' : 'bg-surface-input border-border-default text-content-secondary hover:text-content-primary'
              }`}
              title="Split cart items into Bill A / Bill B"
            >
              <Scissors className="w-3.5 h-3.5 inline mr-1" />
              Split Bill
            </button>
            {tableName && (
              <span className="px-2.5 py-1 text-xs font-bold bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded-md">
                Table: {tableName}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          {(['dine_in', 'takeout', 'delivery'] as const).map(type => (
            <button
              key={type}
              onClick={() => setOrderType(type)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${orderType === type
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
        ) : (
          cart.map(item => (
            <div key={item.id} className="relative">
              <POSCartItem 
                item={item}
                tableName={tableName}
                getCurrencySymbol={getCurrencySymbol}
                updateQuantity={updateQuantity}
                updateSeatNumber={updateSeatNumber}
                updateCourse={updateCourse}
              />
              {isSplitMode && (
                <div className="mt-1 flex items-center justify-end gap-1.5 px-2">
                  <span className="text-[10px] font-bold text-content-muted uppercase">Assign to:</span>
                  <button
                    onClick={() => setSplitAssignment(prev => ({ ...prev, [item.id]: 'A' }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      (splitAssignment[item.id] || 'A') === 'A' 
                        ? 'bg-brand-primary text-white' 
                        : 'bg-surface-elevated text-content-secondary border border-border-default'
                    }`}
                  >
                    Bill A
                  </button>
                  <button
                    onClick={() => setSplitAssignment(prev => ({ ...prev, [item.id]: 'B' }))}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      splitAssignment[item.id] === 'B' 
                        ? 'bg-brand-secondary text-white' 
                        : 'bg-surface-elevated text-content-secondary border border-border-default'
                    }`}
                  >
                    Bill B
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Bottom Section: Totals & Checkout */}
      <div className="p-5 bg-surface-card border-t border-border-default space-y-3 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        {/* Order Notes */}
        <div className="pt-1">
          <input
            type="text"
            placeholder="Add Kitchen Notes (e.g. VIP, Mild spicy)..."
            value={orderNotes}
            onChange={(e) => setOrderNotes(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-surface-input border border-border-default rounded-lg text-content-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
          />
        </div>

        {/* Manager POS Discount */}
        {isManager && cart.length > 0 && (
          <div className="flex items-center justify-between text-xs font-semibold text-content-secondary">
            <span>Discount (%)</span>
            <input
              type="number"
              min="0"
              max="100"
              value={discountPercent || ''}
              onChange={(e) => setDiscountPercent(Math.min(100, Math.max(0, Number(e.target.value))))}
              placeholder="0%"
              className="w-16 px-2 py-1 text-right bg-surface-input border border-border-default rounded text-xs font-bold text-brand-primary"
            />
          </div>
        )}

        <div className="flex justify-between text-sm text-content-secondary">
          <span>Subtotal</span>
          <span>{getCurrencySymbol()}{(getSubtotal() * (1 - discountPercent / 100)).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-content-secondary">
          <span>Tax ({(taxRate * 100).toFixed(1)}%)</span>
          <span>{getCurrencySymbol()}{(getTax() * (1 - discountPercent / 100)).toFixed(2)}</span>
        </div>

        <div className="h-px bg-border-strong my-1"></div>

        <div className="flex justify-between items-center">
          <span className="text-sm font-semibold text-content-primary uppercase tracking-wider">Total</span>
          <span className="text-xl font-bold text-brand-primary">{getCurrencySymbol()}{(getTotal() * (1 - discountPercent / 100)).toFixed(2)}</span>
        </div>

        {tableId && !isManager && (
          <div className="flex items-start gap-2 mt-2 p-2.5 bg-status-warning-bg border border-status-warning/20 rounded-lg text-status-warning text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p>This order will be sent to the manager for review before going to the kitchen.</p>
          </div>
        )}

        <Button
          className="w-full mt-4 h-12 text-base font-semibold shadow-brand-primary/30"
          disabled={cart.length === 0 || loading || isSubmittingRef.current}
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
