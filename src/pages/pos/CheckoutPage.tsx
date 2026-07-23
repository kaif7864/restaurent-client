import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { CreditCard, Banknote, Landmark, CheckCircle, Search, Clock, ChevronRight, Receipt } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';

const formatCurrency = (amount: number) => {
  return `${APP_CONFIG.currencySymbol}${Number(amount).toFixed(2)}`;
};

const CheckoutPage = () => {
  const queryClient = useQueryClient();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi'>('cash');
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: activeSessions = [], isLoading } = useQuery({
    queryKey: ['activeSessions'],
    queryFn: async () => {
      const res = await api.get('/sessions/active');
      return res.data.data;
    }
  });

  const generateBill = useMutation({
    mutationFn: async (sessionId: string) => {
      return api.post(`/sessions/${sessionId}/bill`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
    }
  });

  const processPayment = useMutation({
    mutationFn: async (data: { billId: string, amount: number, method: string }) => {
      return api.post(`/bills/${data.billId}/payments`, {
        amount: data.amount,
        method: data.method
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      setSelectedSessionId(null);
    }
  });

  const selectedSession = activeSessions.find((s: any) => s.id === selectedSessionId);
  const activeBill = selectedSession?.bills?.[0]; // Get the generated bill if it exists

  const sessionTotal = activeBill ? Number(activeBill.total) : selectedSession?.orders?.reduce((sum: number, o: any) => sum + Number(o.total), 0) || 0;
  const sessionSubtotal = activeBill ? Number(activeBill.subtotal) : selectedSession?.orders?.reduce((sum: number, o: any) => sum + Number(o.subtotal), 0) || 0;
  const sessionTax = activeBill ? Number(activeBill.taxTotal) : selectedSession?.orders?.reduce((sum: number, o: any) => sum + Number(o.taxTotal), 0) || 0;
  
  const totalPaid = activeBill?.payments?.filter((p:any) => p.status === 'completed').reduce((sum: number, p: any) => sum + Number(p.amount), 0) || 0;
  const remainingAmount = Math.max(0, sessionTotal - totalPaid);

  React.useEffect(() => {
    if (activeBill && selectedSessionId) {
      setPaymentAmount(remainingAmount.toString());
    }
  }, [activeBill?.id, selectedSessionId, remainingAmount]);
  
  const filteredSessions = activeSessions.filter((s: any) => {
    const tableName = (s.table?.name || '').toLowerCase();
    return tableName.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-surface-bg gap-6 p-6">
      
      {/* LEFT: Sessions List */}
      <div className="w-1/3 flex flex-col bg-surface-card rounded-xl border border-border-default overflow-hidden shadow-card">
        <div className="p-4 border-b border-border-default bg-surface-elevated">
          <h2 className="text-lg font-display font-bold text-content-primary mb-3">Active Tables</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input 
              type="text"
              placeholder="Search table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-bg border border-border-default rounded-lg py-2 pl-9 pr-4 text-sm text-content-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-surface-input rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="text-center py-10">
              <CheckCircle className="w-12 h-12 text-status-success mx-auto mb-3 opacity-50" />
              <p className="text-content-secondary">No active table sessions.</p>
            </div>
          ) : (
            filteredSessions.map((session: any) => {
              const total = session.bills?.length > 0 ? Number(session.bills[0].total) : session.orders.reduce((sum: number, o: any) => sum + Number(o.total), 0);
              
              return (
                <button
                  key={session.id}
                  onClick={() => setSelectedSessionId(session.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedSessionId === session.id 
                      ? 'bg-brand-primary/10 border-brand-primary shadow-sm' 
                      : 'bg-surface-bg border-border-default hover:border-content-muted'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-content-primary">Table {session.table?.name}</span>
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-surface-elevated text-content-secondary border border-border-default">
                        {session.guestCount} Guests
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-brand-primary">
                      {formatCurrency(total)}
                    </span>
                  </div>
                  <div className="flex items-center text-xs text-content-muted">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {session.bills?.length > 0 && <span className="ml-2 px-1.5 py-0.5 bg-status-warning-bg text-status-warning rounded text-[10px] font-bold">BILL GENERATED</span>}
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* RIGHT: Payment Panel */}
      <div className="flex-1 flex flex-col bg-surface-card rounded-xl border border-border-default overflow-hidden shadow-card">
        {selectedSession ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-6 border-b border-border-default flex justify-between items-center bg-surface-elevated">
              <div>
                <h2 className="text-2xl font-display font-bold text-content-primary">
                  Table {selectedSession.table?.name}
                </h2>
                <p className="text-content-secondary mt-1">
                  Session #{selectedSession.id.slice(0, 8).toUpperCase()} • {selectedSession.orders?.length || 0} Orders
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
                {selectedSession.orders?.map((order: any, idx: number) => (
                  <div key={order.id} className="space-y-2">
                    <h4 className="text-xs font-bold text-content-secondary uppercase tracking-wider">Order #{order.orderNumber || idx + 1}</h4>
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-surface-card rounded-lg border border-border-default">
                        <div>
                          <p className="font-medium text-content-primary">{item.quantity}x {item.item.name}</p>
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
              {!activeBill ? (
                <button
                  onClick={() => generateBill.mutate(selectedSession.id)}
                  disabled={generateBill.isPending}
                  className="w-full py-4 bg-surface-elevated hover:bg-border-default text-content-primary rounded-xl font-bold text-lg border-2 border-border-default transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  {generateBill.isPending ? 'Generating...' : 'Generate Final Bill'}
                  {!generateBill.isPending && <Receipt className="w-5 h-5 ml-2" />}
                </button>
              ) : (
                <>
                  <h3 className="text-sm font-bold text-content-primary uppercase tracking-wider mb-4">Payment Method</h3>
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
                    <label className="text-sm font-bold text-content-primary uppercase tracking-wider mb-2 block">Amount to Pay</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-content-muted font-bold">{APP_CONFIG.currencySymbol}</span>
                      <input 
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full bg-surface-bg border border-border-default rounded-xl py-3 pl-8 pr-4 font-bold text-lg text-content-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all outline-none"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => processPayment.mutate({ billId: activeBill.id, amount: Number(paymentAmount), method: paymentMethod })}
                    disabled={processPayment.isPending || Number(paymentAmount) <= 0 || Number(paymentAmount) > remainingAmount}
                    className="w-full py-4 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-lg transition-colors flex items-center justify-center disabled:opacity-50"
                  >
                    {processPayment.isPending ? 'Processing...' : `Pay ${formatCurrency(Number(paymentAmount))}`}
                    {!processPayment.isPending && <ChevronRight className="w-5 h-5 ml-2" />}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-content-muted">
            <CreditCard className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">Select an active table session to process checkout</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default CheckoutPage;
