import React from 'react';
import { Search, CheckCircle, Clock } from 'lucide-react';

interface CheckoutSessionsListProps {
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filteredSessions: any[];
  directOrders: any[];
  selectedSessionId: string | null;
  setSelectedSessionId: (id: string | null) => void;
  formatCurrency: (val: number) => string;
}

export const CheckoutSessionsList: React.FC<CheckoutSessionsListProps> = ({
  isLoading,
  searchQuery,
  setSearchQuery,
  filteredSessions,
  directOrders,
  selectedSessionId,
  setSelectedSessionId,
  formatCurrency
}) => {
  return (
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
        ) : filteredSessions.length === 0 && directOrders.length === 0 ? (
          <div className="text-center py-10">
            <CheckCircle className="w-12 h-12 text-status-success mx-auto mb-3 opacity-50" />
            <p className="text-content-secondary">No active orders or sessions.</p>
          </div>
        ) : (
          <>
            {filteredSessions.map((session: any) => {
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
            })}
            
            {directOrders.filter((o: any) => o.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) || o.table?.name?.toLowerCase().includes(searchQuery.toLowerCase())).map((order: any) => {
              return (
                <button
                  key={order.id}
                  onClick={() => setSelectedSessionId(order.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedSessionId === order.id 
                      ? 'bg-brand-primary/10 border-brand-primary shadow-sm' 
                      : 'bg-surface-bg border-border-default hover:border-content-muted'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-content-primary">
                        {order.table ? `Table ${order.table.name}` : `Order ${order.orderNumber}`}
                      </span>
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-surface-elevated text-content-secondary border border-border-default uppercase">
                        {order.source === 'customer_qr' ? 'QR ORDER' : order.orderType?.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-brand-primary">
                      {formatCurrency(Number(order.total))}
                    </span>
                  </div>
                  <div className="flex items-center text-xs text-content-muted">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </button>
              )
            })}
          </>
        )}
      </div>
    </div>
  );
};
