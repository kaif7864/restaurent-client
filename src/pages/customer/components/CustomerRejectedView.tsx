import React from 'react';

interface CustomerRejectedViewProps {
  activeOrder: any;
  ignoredVoidedOrdersRef: React.MutableRefObject<string[]>;
  setActiveOrder: (order: any) => void;
  setView: (view: string) => void;
  onLogout: () => void;
}

export const CustomerRejectedView: React.FC<CustomerRejectedViewProps> = ({
  activeOrder,
  ignoredVoidedOrdersRef,
  setActiveOrder,
  setView,
  onLogout
}) => {
  return (
    <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col p-6 text-center border-t-8 border-status-error">
        <div className="w-16 h-16 bg-status-error-bg rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-status-error text-3xl">❌</span>
        </div>
        <h2 className="text-2xl font-bold text-content-primary mb-2">Order Cancelled</h2>
        <p className="text-content-secondary mb-6 text-sm">
          Your order has been cancelled.
          <br /><br />
          If you have already paid, your refund will be processed in 3-5 business days.
        </p>

        <div className="bg-surface-input rounded-xl p-4 mb-8 text-left border border-border-default">
          <p className="text-[10px] text-content-muted uppercase font-bold mb-1">Reason</p>
          <p className="text-content-primary text-sm font-medium">
            {activeOrder?.metadata?.voidReason || 'Cancelled by restaurant or customer request.'}
          </p>
        </div>

        <button
          onClick={() => {
            ignoredVoidedOrdersRef.current.push(activeOrder.id);
            localStorage.setItem('savory_ignored_voids', JSON.stringify(ignoredVoidedOrdersRef.current));
            setActiveOrder(null);
            setView('menu');
          }}
          className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold shadow-sm hover:bg-brand-secondary transition-colors"
        >
          Start Fresh (New Order)
        </button>

        <button
          onClick={onLogout}
          className="w-full mt-3 py-3.5 bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-sm hover:bg-surface-input transition-colors"
        >
          Leave Table (Logout)
        </button>
      </div>
    </div>
  );
};
