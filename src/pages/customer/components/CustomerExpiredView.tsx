import React from 'react';

interface CustomerExpiredViewProps {
  onLogout: () => void;
}

export const CustomerExpiredView: React.FC<CustomerExpiredViewProps> = ({ onLogout }) => {
  return (
    <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col p-6 text-center border-t-8 border-status-warning">
        <div className="w-16 h-16 bg-status-warning-bg rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-status-warning text-3xl">⏰</span>
        </div>
        <h2 className="text-2xl font-bold text-content-primary mb-2">Session Expired</h2>
        <p className="text-content-secondary mb-8 text-sm">
          Your session has expired. Please scan the QR code again to start fresh.
        </p>
        <button
          onClick={onLogout}
          className="w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold shadow-sm hover:bg-brand-secondary transition-colors"
        >
          Scan Again (Start Fresh)
        </button>
      </div>
    </div>
  );
};
