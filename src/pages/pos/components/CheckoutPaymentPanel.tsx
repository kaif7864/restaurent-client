import React from 'react';
import { CreditCard, Banknote, Landmark, ChevronRight, Receipt, ArrowRightLeft } from 'lucide-react';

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
  payDirectOrder,
  setIsCashfreeModalOpen
}) => {
  if (!selectedSession && !selectedDirectOrder) {
    return (
      <div className="flex-1 flex flex-col bg-surface-card rounded-xl border border-border-default overflow-hidden shadow-card">
        <div className="h-full flex flex-col items-center justify-center text-content-muted">
          <CreditCard className="w-16 h-16 mb-4 opacity-50" />
          <p className="text-lg">Select an active table session to process checkout</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-surface-card rounded-xl border border-border-default overflow-hidden shadow-card">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-6 border-b border-border-default flex justify-between items-center bg-surface-elevated">
          <div>
            <h2 className="text-2xl font-display font-bold text-content-primary">
              {selectedSession ? `Table ${selectedSession.table?.name}` : `Direct Order ${selectedDirectOrder?.orderNumber}`}
            </h2>
            <p className="text-content-secondary mt-1">
              {selectedSession ? `Session #${selectedSession.id.slice(0, 8).toUpperCase()} • ${selectedSession.orders?.length || 0} Orders` : `Takeout / Delivery`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-content-muted uppercase tracking-wider mb-1">Total Amount Due</p>
            <p className="text-3xl font-display font-bold text-brand-primary">
              {formatCurrency(sessionTotal)}
            </p>
            {activeBill && totalPaid > 0 && (
              <p className="text-sm font-semibold text-status-warning mt-1">
                Remaining: {formatCurrency(remainingAmount)}
              </p>
            )}
          </div>
        </div>

        {/* Orders Summary */}
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar border-b border-border-default bg-surface-bg/50">
          <h3 className="text-sm font-bold text-content-primary uppercase tracking-wider mb-4">Ordered Items</h3>
          
          <div className="space-y-6">
            {(selectedSession ? selectedSession.orders : [selectedDirectOrder]).map((order: any, idx: number) => (
              <div key={order.id} className="space-y-2">
                <h4 className="text-xs font-bold text-content-secondary uppercase tracking-wider">Order #{order.orderNumber || idx + 1}</h4>
                {order.items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-surface-card rounded-lg border border-border-default">
                    <div className="flex items-center gap-3">
                      {(activeBill || selectedDirectOrder) && (
                        <input 
                          type="checkbox" 
                          checked={selectedItemsForPayment.has(item.id)}
                          onChange={(e) => toggleItemSelection(item.id, Number(item.totalPrice), e.target.checked)}
                          className="w-4 h-4 text-brand-primary rounded border-border-strong focus:ring-brand-primary"
                        />
                      )}
                      <div>
                        <p className="font-medium text-content-primary">{item.quantity}x {item.item?.name}</p>
                        {item.seatNumber && <p className="text-[10px] text-content-muted">Seat {item.seatNumber}</p>}
                      </div>
                    </div>
                    <span className="font-medium text-content-primary">{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          
          {/* Totals */}
          <div className="mt-8 pt-4 border-t border-border-default space-y-2">
            <div className="flex justify-between text-content-secondary">
              <span>Subtotal</span>
              <span>{formatCurrency(sessionSubtotal)}</span>
            </div>
            <div className="flex justify-between text-content-secondary">
              <span>Taxes</span>
              <span>{formatCurrency(sessionTax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-content-primary mt-2 pt-2 border-t border-border-default">
              <span>Grand Total</span>
              <span>{formatCurrency(sessionTotal)}</span>
            </div>
            {activeBill && activeBill.payments?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border-default">
                <h4 className="text-xs font-bold text-content-secondary uppercase tracking-wider mb-2">Previous Payments</h4>
                {activeBill.payments.map((payment: any) => (
                  <div key={payment.id} className="flex justify-between items-center text-sm py-1">
                    <span className="text-content-secondary flex items-center gap-1">
                      {payment.method === 'cash' ? <Banknote className="w-3 h-3" /> : payment.method === 'card' ? <CreditCard className="w-3 h-3" /> : <Landmark className="w-3 h-3" />}
                      <span className="capitalize">{payment.method}</span>
                      <span className="text-[10px] ml-2 text-content-muted">{new Date(payment.createdAt).toLocaleTimeString()}</span>
                    </span>
                    <span className="font-semibold text-status-success">{formatCurrency(payment.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Payment Actions */}
        <div className="p-6 bg-surface-card">
          {(!activeBill && !selectedDirectOrder) ? (
            <div className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-bold text-content-secondary uppercase tracking-wider mb-1 block">Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full bg-surface-bg border border-border-default rounded-lg py-2 px-3 text-sm focus:border-brand-primary outline-none"
                    placeholder="e.g., 10"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-bold text-content-secondary uppercase tracking-wider mb-1 block">Tip (Amt)</label>
                  <input
                    type="number"
                    min="0"
                    value={tipAmount}
                    onChange={(e) => setTipAmount(e.target.value)}
                    className="w-full bg-surface-bg border border-border-default rounded-lg py-2 px-3 text-sm focus:border-brand-primary outline-none"
                    placeholder="e.g., 50"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-2">
                <button
                  onClick={() => setIsTransferModalOpen(true)}
                  className="flex-1 py-4 bg-surface-bg hover:bg-surface-elevated text-content-primary rounded-xl font-bold text-lg border-2 border-border-default transition-colors flex items-center justify-center"
                >
                  <ArrowRightLeft className="w-5 h-5 mr-2" />
                  Transfer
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
                  className="flex-[2] py-4 bg-surface-elevated hover:bg-border-default text-content-primary rounded-xl font-bold text-lg border-2 border-border-default transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  {generateBill.isPending ? 'Generating...' : 'Generate Final Bill'}
                  {!generateBill.isPending && <Receipt className="w-5 h-5 ml-2" />}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-content-primary uppercase tracking-wider">Payment Method</h3>
                <button 
                  onClick={() => setIsPrintModalOpen(true)}
                  className="text-brand-primary hover:text-brand-secondary text-sm font-bold flex items-center"
                >
                  <Receipt className="w-4 h-4 mr-1" />
                  Print Bill
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'cash' 
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' 
                      : 'border-border-default bg-surface-bg text-content-secondary hover:border-content-muted'
                  }`}
                >
                  <Banknote className="w-8 h-8 mb-2" />
                  <span className="font-medium">Cash</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'card' 
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' 
                      : 'border-border-default bg-surface-bg text-content-secondary hover:border-content-muted'
                  }`}
                >
                  <CreditCard className="w-8 h-8 mb-2" />
                  <span className="font-medium">Card</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'upi' 
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' 
                      : 'border-border-default bg-surface-bg text-content-secondary hover:border-content-muted'
                  }`}
                >
                  <Landmark className="w-8 h-8 mb-2" />
                  <span className="font-medium">UPI / Wallet</span>
                </button>
              </div>

              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-content-primary uppercase tracking-wider block">Amount to Pay</label>
                  {activeBill && selectedSession?.guestCount > 1 && (
                    <button 
                      onClick={() => setPaymentAmount((remainingAmount / selectedSession.guestCount).toFixed(2))}
                      className="text-xs text-brand-primary font-bold hover:underline"
                    >
                      Split Equally ({selectedSession.guestCount} ways)
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-content-muted font-bold">{getCurrencySymbol()}</span>
                  <input 
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full bg-surface-bg border border-border-default rounded-xl py-3 pl-8 pr-4 font-bold text-lg text-content-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all outline-none"
                  />
                </div>
              </div>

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
                className="w-full py-4 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-lg transition-colors flex items-center justify-center disabled:opacity-50"
              >
                {processPayment.isPending ? 'Processing...' : (remainingAmount === 0 ? 'Close Table / Settle' : `Pay ${formatCurrency(Number(paymentAmount))}`)}
                {!processPayment.isPending && <ChevronRight className="w-5 h-5 ml-2" />}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
