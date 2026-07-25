import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CustomerWelcome from './CustomerWelcome';
import CustomerMenu from './CustomerMenu';

// A simple local store for Customer Session to persist during page reloads
export const useCustomerSession = () => {
  const [session, setSession] = useState<{ name: string; phone: string; token: string; tableId?: string } | null>(() => {
    const saved = localStorage.getItem('savory_customer_session');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (data: { name: string; phone: string; token: string; tableId?: string }) => {
    setSession(data);
    localStorage.setItem('savory_customer_session', JSON.stringify(data));
  };

  const clearSession = () => {
    setSession(null);
    localStorage.removeItem('savory_customer_session');
  };

  return { session, saveSession, clearSession };
};

const CustomerApp = () => {
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get('t');
  
  const { session, saveSession, clearSession } = useCustomerSession();

  if (!tableId) {
    return (
      <div className="min-h-screen bg-surface-bg flex items-center justify-center p-4">
        <div className="bg-surface-card p-6 rounded-2xl shadow-xl text-center max-w-sm w-full border border-border-default">
          <h1 className="text-2xl font-display font-bold text-status-error mb-2">Invalid QR Code</h1>
          <p className="text-content-secondary">This QR code seems to be broken or invalid. Please contact the staff.</p>
        </div>
      </div>
    );
  }

  // If no session exists OR the session is for a different table, show Welcome/OTP Screen
  if (!session || session.tableId !== tableId) {
    return (
      <CustomerWelcome 
        tableId={tableId} 
        onVerified={(data) => saveSession({ ...data, tableId })} 
      />
    );
  }

  // If session exists, show Menu
  return <CustomerMenu tableId={tableId} customerSession={session} onLogout={clearSession} />;
};

export default CustomerApp;
