import React, { useState } from 'react';
import { 
  Search, CheckCircle, Clock, Trash2, Users, Utensils, 
  ChevronRight, AlertCircle, Sparkles, Filter, CreditCard, Flame
} from 'lucide-react';

interface CheckoutSessionsListProps {
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filteredSessions: any[];
  directOrders: any[];
  selectedSessionId: string | null;
  setSelectedSessionId: (id: string | null) => void;
  formatCurrency: (val: number) => string;
  cancelSession?: any;
}

export const CheckoutSessionsList: React.FC<CheckoutSessionsListProps> = ({
  isLoading,
  searchQuery,
  setSearchQuery,
  filteredSessions,
  directOrders,
  selectedSessionId,
  setSelectedSessionId,
  formatCurrency,
  cancelSession
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'billed' | 'direct'>('all');

  const displayedSessions = filteredSessions.filter((s: any) => {
    if (filterTab === 'billed') return s.bills && s.bills.length > 0;
    return true;
  });

  const displayedDirectOrders = filterTab === 'billed' ? [] : directOrders.filter(
    (o: any) =>
      o.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.table?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalActiveCount = displayedSessions.length + displayedDirectOrders.length;

  return (
    <div className="w-80 lg:w-96 flex flex-col bg-surface-card rounded-2xl border border-border-default overflow-hidden shadow-card flex-shrink-0 h-full min-h-0">
      
      {/* ── HEADER ── */}
      <div className="p-4 border-b border-border-default bg-surface-bg/80 backdrop-blur-md flex-shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold shadow-xs">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-content-primary font-display leading-tight">
                Active Tables
              </h2>
              <p className="text-[10px] text-content-muted font-medium">Select a table to settle or print bill</p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full text-xs font-black bg-brand-primary/10 text-brand-primary border border-brand-primary/20 shadow-xs">
            {totalActiveCount} Active
          </span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
          <input
            type="text"
            placeholder="Search by table or bill #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-input border border-border-strong rounded-xl py-2 pl-9 pr-4 text-xs font-medium text-content-primary focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all outline-none"
          />
        </div>

        {/* Filter Pills */}
        <div className="grid grid-cols-3 gap-1 bg-surface-input p-1 rounded-xl">
          {[
            { id: 'all', label: 'All Tables' },
            { id: 'billed', label: 'Bill Ready' },
            { id: 'direct', label: 'Direct POS' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id as any)}
              className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                filterTab === tab.id
                  ? 'bg-surface-card text-brand-primary shadow-xs border border-border-default/60'
                  : 'text-content-muted hover:text-content-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── SESSIONS LIST STREAM ── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2.5 min-h-0 bg-surface-bg/40">
        {isLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-surface-input rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : totalActiveCount === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-14 h-14 rounded-2xl bg-status-success-bg/80 text-status-success flex items-center justify-center mx-auto mb-3 shadow-xs">
              <CheckCircle className="w-7 h-7" />
            </div>
            <p className="text-sm font-black text-content-primary font-display">All Tables Clear!</p>
            <p className="text-xs text-content-secondary mt-1 max-w-[200px] mx-auto">No occupied tables or pending checkouts at the moment.</p>
          </div>
        ) : (
          <>
            {/* Dining Table Sessions */}
            {displayedSessions.map((session: any) => {
              const hasBill = session.bills && session.bills.length > 0;
              const total = hasBill
                ? Number(session.bills[0].total)
                : session.orders?.reduce((sum: number, o: any) => sum + Number(o.total || 0), 0) || 0;
              
              const isSelected = selectedSessionId === session.id;

              return (
                <div
                  key={session.id}
                  onClick={() => setSelectedSessionId(session.id)}
                  className={`group relative p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-surface-card border-brand-primary ring-2 ring-brand-primary/20 shadow-md transform scale-[1.01]'
                      : 'bg-surface-card border-border-default hover:border-brand-primary/40 hover:shadow-sm'
                  }`}
                >
                  {/* Active Indicator Bar */}
                  <div className={`absolute top-0 left-4 right-4 h-0.5 rounded-t-full transition-colors ${
                    isSelected ? 'bg-brand-primary' : hasBill ? 'bg-status-warning' : 'bg-transparent'
                  }`} />

                  {/* Header Row */}
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs font-display shadow-xs ${
                        isSelected 
                          ? 'bg-brand-primary text-white' 
                          : hasBill 
                          ? 'bg-status-warning-bg text-status-warning border border-status-warning/30'
                          : 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20'
                      }`}>
                        {session.table?.name ? `T${session.table.name}` : 'POS'}
                      </div>
                      <div>
                        <span className="font-black text-sm text-content-primary font-display block leading-tight">
                          Table {session.table?.name || 'Direct'}
                        </span>
                        <span className="text-[10px] text-content-muted font-mono">
                          #{session.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black font-display text-brand-primary block tracking-tight">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>

                  {/* Badges & Meta Row */}
                  <div className="flex items-center justify-between text-xs pt-2.5 border-t border-border-default/60">
                    <div className="flex items-center gap-2 text-content-muted text-[11px] font-semibold">
                      <span className="flex items-center gap-1 bg-surface-elevated px-2 py-0.5 rounded-md border border-border-default/50">
                        <Users className="w-3 h-3 text-content-muted" /> {session.guestCount || 2}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-content-muted" />
                        {new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {hasBill ? (
                        <span className="px-2 py-0.5 rounded-md bg-status-warning-bg text-status-warning text-[10px] font-black border border-status-warning/30 animate-pulse flex items-center gap-1">
                          <Flame className="w-2.5 h-2.5" /> BILL READY
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-surface-elevated text-content-secondary text-[10px] font-bold border border-border-default">
                          {session.orders?.length || 0} Orders
                        </span>
                      )}

                      {cancelSession && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Delete session for Table ${session.table?.name || 'POS'}?`)) {
                              cancelSession.mutate(session.id);
                            }
                          }}
                          title="Delete / Cancel ghost session"
                          className="p-1 rounded-md text-content-muted hover:text-status-error hover:bg-status-error/10 border border-transparent hover:border-status-error/20 transition-all ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Direct Orders (Takeout / Delivery / QR) */}
            {displayedDirectOrders.map((order: any) => {
              const isSelected = selectedSessionId === order.id;

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedSessionId(order.id)}
                  className={`group relative p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-surface-card border-brand-primary ring-2 ring-brand-primary/20 shadow-md transform scale-[1.01]'
                      : 'bg-surface-card border-border-default hover:border-brand-primary/40 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-brand-secondary/10 text-brand-secondary flex items-center justify-center font-bold text-xs shadow-xs border border-brand-secondary/20">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-black text-sm text-content-primary font-display block leading-tight">
                          {order.table ? `Table ${order.table.name}` : `Order #${order.orderNumber || order.id?.slice(0, 6)}`}
                        </span>
                        <span className="text-[10px] text-content-muted font-medium capitalize">
                          {order.orderType?.replace(/_/g, ' ') || 'Takeout / Direct POS'}
                        </span>
                      </div>
                    </div>

                    <span className="text-base font-black font-display text-brand-primary tracking-tight">
                      {formatCurrency(Number(order.total || 0))}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2.5 border-t border-border-default/60">
                    <span className="flex items-center gap-1 text-content-muted text-[11px] font-semibold">
                      <Clock className="w-3 h-3" />
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    <span className="px-2 py-0.5 rounded-md bg-brand-primary/10 text-brand-primary text-[10px] font-black border border-brand-primary/20 uppercase">
                      DIRECT POS
                    </span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
};

export default CheckoutSessionsList;
