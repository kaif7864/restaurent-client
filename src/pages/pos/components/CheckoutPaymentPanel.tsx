import React from 'react';
import { CreditCard, Banknote, Landmark, ChevronRight, Receipt, ArrowRightLeft, Trash2 } from 'lucide-react';

interface CheckoutPaymentPanelProps {
  selectedSession: any;
  selectedDirectOrder: any;
  activeBill: any;
  allActiveOrders?: any[];
  sessionTotal: number;
  sessionSubtotal: number;
  sessionTax: number;
  totalPaid: number;
  remainingAmount: number;
  formatCurrency: (val: number) => string;
  getCurrencySymbol: () => string;
  selectedItemsForPayment: Set<string>;
  toggleItemSelection: (id: string, price: number, checked: boolean) => void;
  discountPercent: string;
  setDiscountPercent: (val: string) => void;
  tipAmount: string;
  setTipAmount: (val: string) => void;
  paymentMethod: 'cash' | 'card' | 'upi';
  setPaymentMethod: (val: 'cash' | 'card' | 'upi') => void;
  paymentAmount: string;
  setPaymentAmount: (val: string) => void;
  parsedPaymentAmount: number;
  setIsTransferModalOpen: (val: boolean) => void;
  setIsPrintModalOpen: (val: boolean) => void;
  generateBill: any;
  processPayment: any;
  closeTable: any;
  cancelSession?: any;
  payDirectOrder: any;
  setIsCashfreeModalOpen: (val: boolean) => void;
}

export const CheckoutPaymentPanel: React.FC<CheckoutPaymentPanelProps> = ({
  selectedSession,
  selectedDirectOrder,
  activeBill,
  allActiveOrders,
  sessionTotal,
  sessionSubtotal,
  sessionTax,
  totalPaid,
  remainingAmount,
  formatCurrency,
  getCurrencySymbol,
  selectedItemsForPayment,
  toggleItemSelection,
  discountPercent,
  setDiscountPercent,
  tipAmount,
  setTipAmount,
  paymentMethod,
  setPaymentMethod,
  paymentAmount,
  setPaymentAmount,
  parsedPaymentAmount,
  setIsTransferModalOpen,
  setIsPrintModalOpen,
  generateBill,
  processPayment,
  closeTable,
  cancelSession,
  payDirectOrder,
  setIsCashfreeModalOpen
}) => {
  if (!selectedSession && !selectedDirectOrder) {
    return (
      <div className="flex-1 flex flex-col bg-surface-card rounded-xl border border-border-default overflow-hidden shadow-card">
        <div className="h-full flex flex-col items-center justify-center text-content-muted">
          <CreditCard className="w-16 h-16 mb-4 opacity-50" />
          <p className="text-lg font-medium">Select an active table session to process checkout</p>
        </div>
      </div>
    );
  }

  const handleCancelSession = () => {
    if (!selectedSession) return;
    if (window.confirm(`Are you sure you want to cancel session #${selectedSession.id.slice(0, 8)} for Table ${selectedSession.table?.name}? Any pending bill will be voided.`)) {
      cancelSession?.mutate(selectedSession.id);
    }
  };

  // BUG 20: Safe guest count — prevent division by zero
  const guestCount = Math.max(1, selectedSession?.guestCount || 1);

  return (
    <div className="flex-1 flex flex-col bg-surface-card rounded-xl border border-border-default overflow-hidden shadow-card h-full min-h-0">
      <div className="flex flex-col h-full min-h-0">
        
        {/* ── HEADER (Compact) ── */}
        <div className="px-5 py-3 border-b border-border-default flex justify-between items-center bg-surface-elevated flex-shrink-0">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-display font-black text-content-primary">
                  {selectedSession ? `Table ${selectedSession.table?.name}` : `Direct Order #${selectedDirectOrder?.orderNumber || selectedDirectOrder?.id?.slice(0, 6)}`}
                </h2>
                {selectedSession && cancelSession && (
                  <button
                    onClick={handleCancelSession}
                    disabled={cancelSession.isPending}
                    title="Cancel & Delete ghost session"
                    className="p-1.5 rounded-lg text-status-error hover:bg-status-error/10 border border-status-error/20 transition-all flex items-center gap-1 text-[11px] font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Session</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-content-secondary mt-0.5">
                {selectedSession ? `Session #${selectedSession.id.slice(0, 8).toUpperCase()} • ${selectedSession.orders?.length || 0} Orders` : `Takeout / Delivery`}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-content-muted uppercase tracking-wider">Total Amount Due</p>
            <p className="text-2xl font-display font-black text-brand-primary">
              {formatCurrency(sessionTotal)}
            </p>
            {activeBill && totalPaid > 0 && (
              <p className="text-xs font-bold text-status-warning mt-0.5">
                Remaining: {formatCurrency(remainingAmount)}
              </p>
            )}
          </div>
        </div>

        {/* ── ORDERED ITEMS (Takes 70%+ Panel Height) ── */}
        <div className="flex-1 p-4 bg-surface-bg/30 flex flex-col min-h-0 overflow-hidden">
          <div className="flex justify-between items-center mb-2 flex-shrink-0">
            <h3 className="text-xs font-black text-content-muted uppercase tracking-wider">Ordered Items</h3>
            {activeBill && (
              <span className="text-[11px] text-content-secondary font-medium">Select items for partial payment</span>
            )}
          </div>
          
          {/* Scrollable Items Viewport */}
          <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0 pr-1">
            {(() => {
              const orders = selectedSession ? selectedSession.orders : [selectedDirectOrder];
              const allItems: any[] = [];
              (orders || []).forEach((order: any) => {
                (order?.items || []).forEach((item: any) => {
                  allItems.push({ ...item, _orderNum: order.orderNumber || order.id?.slice(0, 6) });
                });
              });

              // Fallback: If selectedSession has 0 items, search allActiveOrders by tableId, tableName, or sessionId
              if (allItems.length === 0 && Array.isArray(allActiveOrders)) {
                const tId = selectedSession?.tableId;
                const tName = selectedSession?.table?.name;
                const tableOrders = allActiveOrders.filter((o: any) => 
                  (tId && o.tableId === tId) || 
                  (tName && o.table?.name === tName) ||
                  (selectedSession?.id && o.sessionId === selectedSession.id)
                );
                tableOrders.forEach((order: any) => {
                  (order?.items || []).forEach((item: any) => {
                    allItems.push({ ...item, _orderNum: order.orderNumber || order.id?.slice(0, 6) });
                  });
                });
              }

              if (allItems.length === 0) {
                return (
                  <div className="flex flex-col items-center justify-center py-12 gap-1.5 text-content-muted">
                    <span className="text-2xl">🍽️</span>
                    <p className="text-xs font-bold">No items found for this session</p>
                  </div>
                );
              }

              return (
                <div className="space-y-2">
                  {allItems.map((item: any, idx: number) => (
                    <div key={item.id || idx} className="flex justify-between items-center p-3 bg-surface-card rounded-xl border border-border-default hover:border-brand-primary/30 transition-colors shadow-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {(activeBill || selectedDirectOrder) && (
                          <input
                            type="checkbox"
                            checked={selectedItemsForPayment.has(item.id)}
                            onChange={(e) => toggleItemSelection(item.id, Number(item.totalPrice), e.target.checked)}
                            className="w-4 h-4 text-brand-primary rounded border-border-strong focus:ring-brand-primary flex-shrink-0 cursor-pointer"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-content-primary truncate">
                            {item.quantity}× {item.item?.name || item.name || 'Menu Item'}
                          </p>
                          <p className="text-[10px] text-content-muted mt-0.5">
                            Ord #{item._orderNum?.slice(0, 6).toUpperCase()}
                            {item.seatNumber && ` · Seat ${item.seatNumber}`}
                            {item.notes && ` · ${item.notes}`}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-content-primary ml-2 flex-shrink-0">
                        {formatCurrency(Number(item.totalPrice || item.price || 0))}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
          
          {/* Compact Inline Bill Breakdown Strip */}
          <div className="mt-2.5 px-3 py-2 bg-surface-card rounded-xl border border-border-default flex items-center justify-between text-xs flex-shrink-0 shadow-xs">
            <span className="text-content-secondary">Subtotal: <strong className="text-content-primary">{formatCurrency(sessionSubtotal)}</strong></span>
            <span className="text-content-secondary">Taxes: <strong className="text-content-primary">{formatCurrency(sessionTax)}</strong></span>
            <span className="font-bold text-brand-primary text-sm">Total: {formatCurrency(sessionTotal)}</span>
          </div>
        </div>

        {/* ── PAYMENT & ACTIONS (Compact Fixed Footer) ── */}
        <div className="px-4 py-3 bg-surface-card border-t border-border-default flex-shrink-0">
          {(!activeBill && !selectedDirectOrder) ? (
            <div className="space-y-2.5">
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-content-muted uppercase tracking-wider mb-0.5 block">Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full ui-input text-xs h-8"
                    placeholder="e.g. 10"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-content-muted uppercase tracking-wider mb-0.5 block">Tip ({getCurrencySymbol()})</label>
                  <input
                    type="number"
                    min="0"
                    value={tipAmount}
                    onChange={(e) => setTipAmount(e.target.value)}
                    className="w-full ui-input text-xs h-8"
                    placeholder="e.g. 50"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setIsTransferModalOpen(true)}
                  className="px-3 py-2 bg-surface-bg hover:bg-surface-elevated text-content-primary rounded-xl font-bold text-xs border border-border-default transition-colors flex items-center justify-center gap-1"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Transfer
                </button>
                <button
                  onClick={() => {
                    const calculatedDiscount = sessionSubtotal * (Number(discountPercent || 0) / 100);
                    generateBill.mutate({
                      sessionId: selectedSession.id,
                      discount: calculatedDiscount,
                      tip: Number(tipAmount || 0)
                    });
                  }}
                  disabled={generateBill.isPending}
                  className="flex-1 py-2 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1 shadow-sm disabled:opacity-50"
                >
                  {generateBill.isPending ? 'Generating...' : 'Generate Final Bill'}
                  {!generateBill.isPending && <Receipt className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ) : remainingAmount === 0 ? (
            <div className="p-3 bg-status-success-bg/40 border border-status-success/30 rounded-xl flex flex-col gap-2.5 text-center">
              <div className="flex items-center justify-center gap-2 text-status-success font-black text-xs">
                <span>✅ Bill Paid in Full ({getCurrencySymbol()}0.00 Due)</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsPrintModalOpen(true)}
                  className="flex-1 py-2 bg-surface-card hover:bg-surface-elevated text-brand-primary border border-border-default rounded-xl font-bold text-xs shadow-xs flex items-center justify-center gap-1"
                >
                  <Receipt className="w-3.5 h-3.5" /> Print Receipt
                </button>
                {/* BUG 1: Use dedicated close-table endpoint instead of ₹0 payment */}
                <button
                  onClick={() => {
                    if (activeBill) {
                      closeTable.mutate(activeBill.id);
                    } else if (selectedDirectOrder) {
                      // Direct orders are already fully processed in payDirectOrder
                      payDirectOrder.mutate({ orderId: selectedDirectOrder.id, amount: 0, method: 'cash' });
                    }
                  }}
                  disabled={closeTable.isPending || payDirectOrder.isPending}
                  className="flex-1 py-2 bg-status-success text-white rounded-xl font-bold text-xs shadow-md hover:bg-status-success/90 transition-all flex items-center justify-center gap-1 disabled:opacity-50"
                >
                  {closeTable.isPending ? 'Closing...' : 'Close & Free Table'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              
              {/* Payment Method Selector Bar (Compact Chips) */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black text-content-muted uppercase tracking-wider">Payment Method</span>
                <button
                  onClick={() => setIsPrintModalOpen(true)}
                  className="text-brand-primary hover:underline text-xs font-bold flex items-center gap-1"
                >
                  <Receipt className="w-3.5 h-3.5" /> Print Bill
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-xs'
                      : 'border-border-default bg-surface-bg text-content-secondary hover:bg-surface-hover'
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" /> Cash
                </button>

                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'card'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-xs'
                      : 'border-border-default bg-surface-bg text-content-secondary hover:bg-surface-hover'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Card
                </button>

                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-xs'
                      : 'border-border-default bg-surface-bg text-content-secondary hover:bg-surface-hover'
                  }`}
                >
                  <Landmark className="w-3.5 h-3.5" /> UPI / Wallet
                </button>
              </div>

              {/* Amount Input & Split */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted font-bold text-xs">{getCurrencySymbol()}</span>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full bg-surface-bg border border-border-default rounded-xl py-1.5 pl-7 pr-3 font-bold text-xs text-content-primary focus:border-brand-primary outline-none"
                    placeholder="Amount to pay"
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* BUG 20: Safe division — guestCount is already guaranteed >= 1 */}
                {activeBill && guestCount > 1 && (
                  <button
                    onClick={() => setPaymentAmount((remainingAmount / guestCount).toFixed(2))}
                    className="px-2 py-1.5 bg-surface-bg hover:bg-surface-elevated text-brand-primary text-[11px] font-bold border border-border-default rounded-xl whitespace-nowrap"
                  >
                    Split ({guestCount}x)
                  </button>
                )}

                <button
                  onClick={() => {
                    if (paymentMethod === 'upi' || paymentMethod === 'card') {
                      setIsCashfreeModalOpen(true);
                    } else {
                      if (activeBill) {
                        processPayment.mutate({ billId: activeBill.id, amount: parsedPaymentAmount, method: paymentMethod });
                      } else if (selectedDirectOrder) {
                        payDirectOrder.mutate({ orderId: selectedDirectOrder.id, amount: parsedPaymentAmount, method: paymentMethod });
                      }
                    }
                  }}
                  disabled={processPayment.isPending || payDirectOrder.isPending || parsedPaymentAmount <= 0 || (remainingAmount > 0 && parsedPaymentAmount > remainingAmount)}
                  className="flex-1 py-2 px-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1 shadow-md disabled:opacity-50 whitespace-nowrap"
                >
                  {processPayment.isPending ? 'Processing...' : `Pay ${formatCurrency(parsedPaymentAmount)}`}
                  {!processPayment.isPending && <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
