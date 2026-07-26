import React from 'react';
import { CreditCard, Banknote, Landmark, ChevronRight, Receipt, ArrowRightLeft, Trash2 } from 'lucide-react';

interface CheckoutPaymentPanelProps {
  selectedSession: any;
  selectedDirectOrder: any;
  activeBill: any;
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
  setIsTransferModalOpen: (val: boolean) => void;
  setIsPrintModalOpen: (val: boolean) => void;
  generateBill: any;
  processPayment: any;
  cancelSession?: any;
  payDirectOrder: any;
  setIsCashfreeModalOpen: (val: boolean) => void;
}

export const CheckoutPaymentPanel: React.FC<CheckoutPaymentPanelProps> = ({
  selectedSession,
  selectedDirectOrder,
  activeBill,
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
  setIsTransferModalOpen,
  setIsPrintModalOpen,
  generateBill,
  processPayment,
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

        {/* ── ORDERED ITEMS (Expanded, Takes Maximum Vertical Space) ── */}
        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar bg-surface-bg/40 flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-2.5 flex-shrink-0">
            <h3 className="text-xs font-black text-content-muted uppercase tracking-wider">Ordered Items</h3>
            {activeBill && (
              <span className="text-[11px] text-content-secondary font-medium">Select items for partial payment</span>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
            {(() => {
              const orders = selectedSession ? selectedSession.orders : [selectedDirectOrder];
              const allItems: any[] = [];
              (orders || []).forEach((order: any) => {
                (order?.items || []).forEach((item: any) => {
                  allItems.push({ ...item, _orderNum: order.orderNumber || order.id?.slice(0, 6) });
                });
              });

              if (allItems.length === 0) {
                return (
                  <div className="flex flex-col items-center justify-center py-8 gap-1.5 text-content-muted">
                    <span className="text-2xl">🍽️</span>
                    <p className="text-xs font-bold">No items found for this session</p>
                  </div>
                );
              }

              return (
                <div className="space-y-1.5">
                  {allItems.map((item: any, idx: number) => (
                    <div key={item.id || idx} className="flex justify-between items-center px-3 py-2 bg-surface-card rounded-xl border border-border-default hover:border-brand-primary/30 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {(activeBill || selectedDirectOrder) && (
                          <input
                            type="checkbox"
                            checked={selectedItemsForPayment.has(item.id)}
                            onChange={(e) => toggleItemSelection(item.id, Number(item.totalPrice), e.target.checked)}
                            className="w-4 h-4 text-brand-primary rounded border-border-strong focus:ring-brand-primary flex-shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-content-primary truncate">
                            {item.quantity}× {item.item?.name || item.name || 'Menu Item'}
                          </p>
                          <p className="text-[10px] text-content-muted">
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
          
          {/* Totals Summary Line */}
          <div className="mt-3 pt-3 border-t border-border-default space-y-1 text-xs flex-shrink-0">
            <div className="flex justify-between text-content-secondary font-medium">
              <span>Subtotal</span>
              <span>{formatCurrency(sessionSubtotal)}</span>
            </div>
            <div className="flex justify-between text-content-secondary font-medium">
              <span>Taxes (5% GST)</span>
              <span>{formatCurrency(sessionTax)}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-content-primary pt-1 border-t border-border-default/60">
              <span>Grand Total</span>
              <span className="text-brand-primary">{formatCurrency(sessionTotal)}</span>
            </div>

            {activeBill && activeBill.payments?.length > 0 && (
              <div className="pt-2 border-t border-border-default mt-2">
                <p className="text-[10px] font-bold text-content-muted uppercase tracking-wider mb-1">Previous Payments</p>
                {activeBill.payments.map((payment: any) => (
                  <div key={payment.id} className="flex justify-between items-center text-xs py-0.5">
                    <span className="text-content-secondary capitalize flex items-center gap-1">
                      {payment.method === 'cash' ? <Banknote className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                      {payment.method}
                    </span>
                    <span className="font-bold text-status-success">{formatCurrency(payment.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── PAYMENT & ACTIONS (Compact Footer) ── */}
        <div className="p-4 bg-surface-card border-t border-border-default flex-shrink-0">
          {(!activeBill && !selectedDirectOrder) ? (
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-content-muted uppercase tracking-wider mb-1 block">Discount (%)</label>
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
                  <label className="text-[10px] font-bold text-content-muted uppercase tracking-wider mb-1 block">Tip ({getCurrencySymbol()})</label>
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
                  className="px-4 py-2.5 bg-surface-bg hover:bg-surface-elevated text-content-primary rounded-xl font-bold text-xs border border-border-default transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowRightLeft className="w-4 h-4" /> Transfer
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
                  className="flex-1 py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  {generateBill.isPending ? 'Generating...' : 'Generate Final Bill'}
                  {!generateBill.isPending && <Receipt className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              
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
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-xs'
                      : 'border-border-default bg-surface-bg text-content-secondary hover:bg-surface-hover'
                  }`}
                >
                  <Banknote className="w-4 h-4" /> Cash
                </button>

                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'card'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-xs'
                      : 'border-border-default bg-surface-bg text-content-secondary hover:bg-surface-hover'
                  }`}
                >
                  <CreditCard className="w-4 h-4" /> Card
                </button>

                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-xs'
                      : 'border-border-default bg-surface-bg text-content-secondary hover:bg-surface-hover'
                  }`}
                >
                  <Landmark className="w-4 h-4" /> UPI / Wallet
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
                    className="w-full bg-surface-bg border border-border-default rounded-xl py-2 pl-7 pr-3 font-bold text-sm text-content-primary focus:border-brand-primary outline-none"
                    placeholder="Amount to pay"
                  />
                </div>

                {activeBill && selectedSession?.guestCount > 1 && (
                  <button
                    onClick={() => setPaymentAmount((remainingAmount / selectedSession.guestCount).toFixed(2))}
                    className="px-2.5 py-2 bg-surface-bg hover:bg-surface-elevated text-brand-primary text-[11px] font-bold border border-border-default rounded-xl whitespace-nowrap"
                  >
                    Split ({selectedSession.guestCount}x)
                  </button>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => {
                  if (remainingAmount === 0) {
                    if (activeBill) {
                      processPayment.mutate({ billId: activeBill.id, amount: 0, method: paymentMethod });
                    } else if (selectedDirectOrder) {
                      payDirectOrder.mutate({ orderId: selectedDirectOrder.id, amount: 0, method: paymentMethod });
                    }
                  } else if (paymentMethod === 'upi' || paymentMethod === 'card') {
                    setIsCashfreeModalOpen(true);
                  } else {
                    if (activeBill) {
                      processPayment.mutate({ billId: activeBill.id, amount: Number(paymentAmount) || 0, method: paymentMethod });
                    } else if (selectedDirectOrder) {
                      payDirectOrder.mutate({ orderId: selectedDirectOrder.id, amount: Number(paymentAmount) || 0, method: paymentMethod });
                    }
                  }
                }}
                disabled={processPayment.isPending || payDirectOrder.isPending || (remainingAmount > 0 && (Number(paymentAmount) <= 0 || Number(paymentAmount) > remainingAmount))}
                className="w-full py-3 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
              >
                {processPayment.isPending ? 'Processing...' : (remainingAmount === 0 ? 'Close Table / Settle' : `Pay ${formatCurrency(Number(paymentAmount))}`)}
                {!processPayment.isPending && <ChevronRight className="w-4 h-4" />}
              </button>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};
