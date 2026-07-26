import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { Card } from '@/components/ui/Card';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import ZReportModal from '@/components/modals/ZReportModal';
import OrderDetailModal from '@/components/modals/OrderDetailModal';
import RejectionReasonModal from '@/components/modals/RejectionReasonModal';
import { 
  Users, Activity, DollarSign, Clock, LayoutGrid, 
  ShoppingCart, CheckCircle, RefreshCw, TrendingUp,
  Bell, ChefHat, ArrowUpRight, Wallet, TableIcon, Sparkles,
  ArrowRight, ShieldAlert, AlertCircle, ChevronRight, Check, X, Loader2
} from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';
import { useSettingsStore } from '@/stores/settingsStore';
import { useOrderLockStore } from '@/stores/orderLockStore';
import { useSocket } from '@/hooks/useSocket';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// ─── Ultra-Premium Stat Card ────────────────────────────────────────────────
const PremiumStatCard = ({ label, value, sub, icon: Icon, color, glowColor, onClick, trend }: any) => (
  <Card 
    onClick={onClick}
    className={`relative overflow-hidden group border border-border-default hover:border-brand-primary/40 bg-surface-card p-5 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl cursor-pointer`}
  >
    {/* Soft Glow Background Layer */}
    <div className={`absolute top-0 right-0 -mt-6 -mr-6 w-28 h-28 opacity-15 rounded-full blur-2xl group-hover:opacity-35 transition-opacity duration-700 ${glowColor}`} />
    
    <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-content-muted uppercase tracking-widest font-mono">
          {label}
        </span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div>
        <div className="text-3xl sm:text-4xl font-black font-display text-content-primary tracking-tight leading-none flex items-baseline gap-2">
          {value}
          {trend && (
            <span className="text-xs font-bold text-status-success bg-status-success-bg px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <ArrowUpRight className="w-3 h-3" /> {trend}
            </span>
          )}
        </div>
        {sub && (
          <p className="text-xs font-medium text-content-secondary mt-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
            {sub}
          </p>
        )}
      </div>
    </div>
  </Card>
);

// ─── Table Status Map ───────────────────────────────────────────────────────
const TABLE_STATUS: Record<string, { label: string; dot: string; border: string; text: string; bg: string }> = {
  available:     { label: 'Free',     dot: 'bg-status-success animate-pulse', border: 'border-status-success/30 hover:border-status-success', text: 'text-status-success', bg: 'bg-status-success-bg/40' },
  occupied:      { label: 'Occupied', dot: 'bg-status-error',                 border: 'border-status-error/30 hover:border-status-error',     text: 'text-status-error',   bg: 'bg-status-error-bg/40' },
  reserved:      { label: 'Reserved', dot: 'bg-brand-secondary',             border: 'border-brand-secondary/30 hover:border-brand-secondary', text: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
  needs_cleaning:{ label: 'Cleaning', dot: 'bg-status-warning',               border: 'border-status-warning/30 hover:border-status-warning', text: 'text-status-warning', bg: 'bg-status-warning-bg/40' },
};

// ─── Order Status Badges ───────────────────────────────────────────────────
const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  pending:          { label: 'Pending',    color: 'bg-status-warning-bg text-status-warning border-status-warning/30' },
  pending_approval: { label: 'Approval Req',color: 'bg-brand-primary/10 text-brand-primary border-brand-primary/30' },
  sent:             { label: 'In Kitchen', color: 'bg-status-info-bg text-status-info border-status-info/30' },
  active:           { label: 'Active',     color: 'bg-status-success-bg text-status-success border-status-success/30' },
  served:           { label: 'Served',     color: 'bg-surface-elevated text-content-muted border-border-default' },
  paid:             { label: 'Paid',       color: 'bg-status-success-bg text-status-success border-status-success/30' },
  voided:           { label: 'Voided',     color: 'bg-status-error-bg text-status-error border-status-error/30' },
};

const DashboardHome = () => {
  const { user }          = useAuthStore();
  const navigate          = useNavigate();
  const getCurrencySymbol = useSettingsStore(s => s.getCurrencySymbol);
  const fmt = (n: number) => `${getCurrencySymbol()}${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  const [zOpen, setZOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const canFinancials     = user?.roles?.some((r: string) => ['owner', 'manager'].includes(r));

  // Queries
  const { data: metrics = {}, isLoading: m1, refetch: refM } = useQuery({
    queryKey: ['dash-metrics'],
    queryFn: async () => { const r = await api.get('/analytics/dashboard'); return r.data.data ?? {}; },
  });
  const { data: tables = [], isLoading: m2, refetch: refT } = useQuery({
    queryKey: ['dash-tables'],
    queryFn: async () => { const r = await api.get('/tables'); return r.data.data ?? []; },
  });
  const { data: orders = [], refetch: refO } = useQuery({
    queryKey: ['dash-orders'],
    queryFn: async () => { const r = await api.get('/orders'); return r.data.data ?? []; },
    refetchInterval: 5000,
  });
  const { data: waitlist = [], refetch: refW } = useQuery({
    queryKey: ['dash-waitlist'],
    queryFn: async () => { const r = await api.get('/waitlist'); return r.data.data ?? []; },
    enabled: APP_CONFIG.features.reservations,
  });

  const { lockOrder, unlockOrder, isOrderLocked } = useOrderLockStore();
  const [rejectTargetOrder, setRejectTargetOrder] = useState<any>(null);

  const approveOrder = useMutation({
    mutationFn: async (orderId: string) => {
      lockOrder(orderId);
      return api.put(`/orders/${orderId}/status`, { status: 'sent' });
    },
    onSuccess: () => {
      refO();
      toast.success('Order approved & sent to kitchen!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to approve order');
    },
    onSettled: (_, __, orderId) => {
      unlockOrder(orderId);
      refO();
    }
  });

  const rejectOrder = useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason?: string }) => {
      lockOrder(orderId);
      return api.put(`/orders/${orderId}/status`, { status: 'voided', rejectionReason: reason });
    },
    onSuccess: () => {
      refO();
      toast.error('Re-ordered items rejected');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to reject order');
    },
    onSettled: (_, __, variables) => {
      const id = typeof variables === 'string' ? variables : variables.orderId;
      unlockOrder(id);
      refO();
    }
  });

  // WebSocket Live Updates (Silent refetch, no duplicate toast)
  useSocket(() => {
    refO(); refT(); refM();
  });

  // Numbers & States
  const occupied   = tables.filter((t: any) => t.status === 'occupied').length;
  const free       = tables.filter((t: any) => t.status === 'available').length;
  const cleaning   = tables.filter((t: any) => t.status === 'needs_cleaning').length;
  const reserved   = tables.filter((t: any) => t.status === 'reserved').length;
  const waiting    = waitlist.filter((w: any) => w.status === 'waiting').length;
  const activeOrders = orders.filter((o: any) => !['paid', 'voided'].includes(o.status));
  const pending    = orders.filter((o: any) => o.status === 'pending_approval').length;

  const occupancyRate = tables.length > 0 ? Math.round((occupied / tables.length) * 100) : 0;

  if (m1 && m2) return <DashboardSkeleton />;

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="min-h-screen bg-surface-bg pb-12">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500">

        {/* ════════════════════════════════════════
            PREMIUM HEADER BAR
        ════════════════════════════════════════ */}
        <div className="relative overflow-hidden bg-gradient-to-r from-surface-card via-surface-card to-surface-elevated border border-border-default rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 min-h-[100px]">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-status-success-bg text-status-success border border-status-success/20">
                  <span className="w-2 h-2 rounded-full bg-status-success animate-ping" />
                  Live Operational Stream
                </span>
                <span className="text-xs text-content-muted font-medium font-mono">
                  {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black font-display text-content-primary tracking-tight truncate">
                {greeting}, <span className="text-brand-primary">{user?.name}</span> 👋
              </h1>
              <p className="text-content-secondary text-xs sm:text-sm font-medium truncate">
                Here is your live floor activity, kitchen queue, and restaurant status.
              </p>
            </div>

            {/* Actions & Alerts Group (Fixed Row & Height to Prevent Layout Shift) */}
            <div className="flex items-center gap-2.5 shrink-0 self-stretch md:self-center">
              {pending > 0 && (
                <button
                  onClick={() => navigate('/order-status')}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-status-error to-red-600 text-white px-3.5 h-10 rounded-xl text-xs font-bold shadow-md shadow-status-error/20 hover:scale-105 transition-all animate-pulse whitespace-nowrap"
                >
                  <Bell className="w-4 h-4" />
                  <span>{pending} Pending Approval</span>
                </button>
              )}

              <button
                onClick={() => { refM(); refT(); refO(); refW(); toast.success('Live operations synced!'); }}
                className="h-10 w-10 flex items-center justify-center bg-surface-card hover:bg-surface-elevated border border-border-default rounded-xl text-content-secondary hover:text-content-primary shadow-xs transition-colors shrink-0"
                title="Refresh Live Operations"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {canFinancials && (
                <button
                  onClick={() => setZOpen(true)}
                  className="h-10 bg-brand-primary hover:bg-brand-primary/90 text-white px-4 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all whitespace-nowrap"
                >
                  Generate Z-Report
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════
            OPERATIONAL STAT CARDS ROW
        ════════════════════════════════════════ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <PremiumStatCard
            label="Floor Occupancy"
            value={`${occupied} / ${tables.length}`}
            sub={`${free} available · ${cleaning} cleaning`}
            icon={LayoutGrid}
            color="bg-status-warning/10 text-status-warning"
            glowColor="bg-status-warning"
            onClick={() => navigate('/tables')}
          />

          <PremiumStatCard
            label="Active Kitchen Orders"
            value={activeOrders.length}
            sub={`${pending} orders awaiting approval`}
            icon={ChefHat}
            color="bg-brand-primary/10 text-brand-primary"
            glowColor="bg-brand-primary"
            onClick={() => navigate('/order-status')}
          />

          {canFinancials ? (
            <PremiumStatCard
              label="Today's Total Sales"
              value={fmt(metrics?.todaySales)}
              sub={`${metrics?.todayOrdersCount || 0} orders completed today`}
              icon={DollarSign}
              color="bg-status-success/10 text-status-success"
              glowColor="bg-status-success"
              trend={metrics?.salesGrowth != null ? `${Math.abs(Number(metrics.salesGrowth)).toFixed(0)}%` : undefined}
              onClick={() => navigate('/analytics')}
            />
          ) : (
            <PremiumStatCard
              label="Orders Served Today"
              value={metrics?.todayOrdersCount || 0}
              sub="Completed table orders"
              icon={ShoppingCart}
              color="bg-status-success/10 text-status-success"
              glowColor="bg-status-success"
            />
          )}

          <PremiumStatCard
            label="Waitlist Customers"
            value={waiting}
            sub="Guests in queue for seating"
            icon={Users}
            color="bg-brand-secondary/10 text-brand-secondary"
            glowColor="bg-brand-secondary"
            onClick={() => navigate('/waitlist')}
          />
        </div>

        {/* ════════════════════════════════════════
            MAIN DASHBOARD GRID: ORDERS + FLOOR
        ════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* ── LIVE ORDERS STREAM (7 Cols) ────────────────── */}
          <div className="lg:col-span-7 bg-surface-card border border-border-default rounded-3xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border-default mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black font-display text-content-primary flex items-center gap-2">
                      Live Orders Queue
                      <span className="text-xs bg-brand-primary text-white font-bold px-2 py-0.5 rounded-full">
                        {activeOrders.length}
                      </span>
                    </h2>
                    <p className="text-xs text-content-secondary mt-0.5">Real-time incoming customer & waiter orders</p>
                  </div>
                </div>

                <button 
                  onClick={() => navigate('/order-status')}
                  className="text-xs font-bold text-brand-primary hover:text-brand-secondary flex items-center gap-1 transition-colors"
                >
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Order Rows */}
              <div className="space-y-3 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
                {activeOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-content-muted gap-2 border border-dashed border-border-default rounded-2xl">
                    <CheckCircle className="w-10 h-10 text-status-success/40" />
                    <p className="text-sm font-bold text-content-primary">No Active Orders</p>
                    <p className="text-xs text-content-secondary">New orders from QR scan or POS will appear here instantly.</p>
                  </div>
                ) : (
                  activeOrders.slice(0, 7).map((order: any) => {
                    const statusBadge = ORDER_STATUS[order.status] || ORDER_STATUS['active'];
                    const itemCount = order.items?.length || 0;
                    const isPendingApproval = order.status === 'pending_approval' || (order.items || []).some((i: any) => i.status === 'pending_approval');

                    return (
                      <div 
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className="group flex items-center justify-between p-4 bg-surface-bg hover:bg-surface-elevated border border-border-default hover:border-brand-primary/40 rounded-2xl transition-all duration-200 cursor-pointer shadow-xs active:scale-[0.99] active:bg-surface-elevated"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="min-w-[48px] px-2 h-11 rounded-2xl bg-surface-card border border-border-default group-hover:border-brand-primary/40 flex items-center justify-center font-black text-brand-primary text-xs whitespace-nowrap overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                            {(() => {
                              if (!order.table?.name) return 'POS';
                              const tName = String(order.table.name).toUpperCase().trim();
                              if (tName.startsWith('T-') || tName.startsWith('T')) return tName;
                              return `T-${tName}`;
                            })()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-content-primary text-sm truncate">
                                {order.table?.name ? `Table ${order.table.name}` : 'Takeout / Direct POS'}
                              </span>
                              <span className="text-[10px] font-mono font-bold text-content-muted">
                                #{order.id?.slice(0, 6).toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-content-secondary mt-0.5 truncate">
                              {itemCount} item{itemCount !== 1 ? 's' : ''} • {order.items?.[0]?.item?.name || 'Order Item'}
                              {itemCount > 1 ? ` +${itemCount - 1} more` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0" onClick={(e) => isPendingApproval && e.stopPropagation()}>
                          {isPendingApproval ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  approveOrder.mutate(order.id);
                                }}
                                disabled={isOrderLocked(order.id)}
                                title="Approve & Send to Kitchen"
                                className="w-8 h-8 rounded-xl bg-status-success-bg text-status-success hover:bg-status-success hover:text-white border border-status-success/30 flex items-center justify-center transition-all duration-150 shadow-xs active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isOrderLocked(order.id) && approveOrder.variables === order.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-status-success" />
                                ) : (
                                  <Check className="w-4 h-4 stroke-[3]" />
                                )}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRejectTargetOrder(order);
                                }}
                                disabled={isOrderLocked(order.id)}
                                title="Reject Pending Items"
                                className="w-8 h-8 rounded-xl bg-status-error-bg text-status-error hover:bg-status-error hover:text-white border border-status-error/30 flex items-center justify-center transition-all duration-150 shadow-xs active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isOrderLocked(order.id) ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-status-error" />
                                ) : (
                                  <X className="w-4 h-4 stroke-[3]" />
                                )}
                              </button>
                            </div>
                          ) : (
                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusBadge.color}`}>
                              {statusBadge.label}
                            </span>
                          )}
                          <span className="text-sm font-black font-display text-content-primary">
                            {fmt(order.total)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* ── LIVE FLOOR LAYOUT (5 Cols) ────────────────── */}
          <div className="lg:col-span-5 bg-surface-card border border-border-default rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border-default mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-status-warning/10 flex items-center justify-center text-status-warning">
                    <LayoutGrid className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black font-display text-content-primary">Floor Occupancy</h2>
                    <p className="text-xs text-content-secondary mt-0.5">{occupancyRate}% Floor Capacity Occupied</p>
                  </div>
                </div>

                <button 
                  onClick={() => navigate('/tables')}
                  className="text-xs font-bold text-brand-primary hover:text-brand-secondary transition-colors"
                >
                  Floor Map →
                </button>
              </div>

              {/* Floor Occupancy Progress Bar */}
              <div className="space-y-1.5 mb-5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-content-secondary">Live Capacity Status</span>
                  <span className="text-brand-primary">{occupied} of {tables.length} Occupied</span>
                </div>
                <div className="w-full h-2.5 bg-surface-input rounded-full overflow-hidden p-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-brand-primary to-status-warning rounded-full transition-all duration-700" 
                    style={{ width: `${Math.min(100, Math.max(5, occupancyRate))}%` }}
                  />
                </div>
              </div>

              {/* Table Tiles Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-[340px] overflow-y-auto custom-scrollbar">
                {tables.map((table: any) => {
                  const status = TABLE_STATUS[table.status] ?? TABLE_STATUS['available'];
                  return (
                    <div
                      key={table.id}
                      onClick={() => navigate('/tables')}
                      className={`p-3 rounded-2xl border-2 transition-all duration-300 cursor-pointer hover:scale-105 ${status.bg} ${status.border} flex flex-col justify-between h-20 shadow-xs`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black font-display text-content-primary text-sm">
                          {table.name || `T${table.number}`}
                        </span>
                        <span className={`w-2 h-2 rounded-full ${status.dot}`} />
                      </div>

                      <span className={`text-[10px] font-bold uppercase tracking-wider ${status.text}`}>
                        {status.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Table Counters Footer */}
            <div className="grid grid-cols-4 gap-2 pt-4 border-t border-border-default text-center">
              <div className="bg-status-success-bg/30 p-2 rounded-xl">
                <p className="text-lg font-black text-status-success">{free}</p>
                <p className="text-[10px] font-bold text-content-muted uppercase">Free</p>
              </div>
              <div className="bg-status-error-bg/30 p-2 rounded-xl">
                <p className="text-lg font-black text-status-error">{occupied}</p>
                <p className="text-[10px] font-bold text-content-muted uppercase">Occupied</p>
              </div>
              <div className="bg-status-warning-bg/30 p-2 rounded-xl">
                <p className="text-lg font-black text-status-warning">{cleaning}</p>
                <p className="text-[10px] font-bold text-content-muted uppercase">Cleaning</p>
              </div>
              <div className="bg-brand-secondary/10 p-2 rounded-xl">
                <p className="text-lg font-black text-brand-secondary">{reserved}</p>
                <p className="text-[10px] font-bold text-content-muted uppercase">Reserved</p>
              </div>
            </div>
          </div>

        </div>

        {/* ════════════════════════════════════════
            BOTTOM ROW: WAITLIST & ACTION ITEMS
        ════════════════════════════════════════ */}
        {APP_CONFIG.features.reservations && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Live Waitlist Queue (7 Cols) */}
            <div className="lg:col-span-7 bg-surface-card border border-border-default rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-border-default mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-secondary/10 flex items-center justify-center text-brand-secondary">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black font-display text-content-primary">
                      Waitlist Queue ({waiting})
                    </h2>
                    <p className="text-xs text-content-secondary mt-0.5">Customers waiting for floor seating</p>
                  </div>
                </div>

                <button 
                  onClick={() => navigate('/waitlist')}
                  className="text-xs font-bold text-brand-secondary hover:underline"
                >
                  Manage Waitlist →
                </button>
              </div>

              <div className="space-y-2.5">
                {waitlist.filter((w: any) => w.status === 'waiting').slice(0, 4).map((w: any, idx: number) => (
                  <div key={w.id} className="flex items-center justify-between p-3.5 bg-surface-bg rounded-2xl border border-border-default">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-brand-secondary/10 text-brand-secondary font-black text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-content-primary">{w.customerName}</p>
                        <p className="text-xs text-content-muted">{w.partySize} Guests • {w.phone}</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => navigate('/tables')}
                      className="px-3 py-1.5 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white rounded-xl text-xs font-bold transition-colors"
                    >
                      Seat Guest
                    </button>
                  </div>
                ))}

                {waiting === 0 && (
                  <div className="py-8 text-center text-xs text-content-muted font-medium border border-dashed border-border-default rounded-2xl">
                    No customers currently in the waitlist queue.
                  </div>
                )}
              </div>
            </div>

            {/* Urgent Attention Panel (5 Cols) */}
            <div className="lg:col-span-5 bg-surface-card border border-border-default rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 pb-4 border-b border-border-default mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-status-error/10 flex items-center justify-center text-status-error">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black font-display text-content-primary">Floor Alerts</h2>
                    <p className="text-xs text-content-secondary mt-0.5">Instant action items requiring attention</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {pending > 0 && (
                    <div 
                      onClick={() => navigate('/order-status')}
                      className="flex items-center justify-between p-4 bg-status-error-bg/40 border border-status-error/30 rounded-2xl cursor-pointer hover:bg-status-error-bg/70 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-status-error animate-ping" />
                        <div>
                          <p className="text-xs font-bold text-content-primary">{pending} Orders Require Approval</p>
                          <p className="text-[11px] text-content-muted mt-0.5">Click to review and send to kitchen</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-status-error" />
                    </div>
                  )}

                  {cleaning > 0 && (
                    <div 
                      onClick={() => navigate('/tables')}
                      className="flex items-center justify-between p-4 bg-status-warning-bg/40 border border-status-warning/30 rounded-2xl cursor-pointer hover:bg-status-warning-bg/70 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-status-warning" />
                        <div>
                          <p className="text-xs font-bold text-content-primary">{cleaning} Tables Need Cleaning</p>
                          <p className="text-[11px] text-content-muted mt-0.5">Busser attention required</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-status-warning" />
                    </div>
                  )}

                  {pending === 0 && cleaning === 0 && (
                    <div className="py-8 text-center text-xs text-content-muted font-medium border border-dashed border-border-default rounded-2xl flex flex-col items-center gap-2">
                      <CheckCircle className="w-8 h-8 text-status-success/50" />
                      <p className="font-bold text-content-primary">All Clear!</p>
                      <p className="text-[11px]">No urgent action items pending on the floor.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      <ZReportModal isOpen={zOpen} onClose={() => setZOpen(false)} />
      
      <OrderDetailModal 
        isOpen={!!selectedOrder} 
        onClose={() => setSelectedOrder(null)} 
        order={selectedOrder}
        onRefresh={refO}
      />

      <RejectionReasonModal
        isOpen={!!rejectTargetOrder}
        onClose={() => setRejectTargetOrder(null)}
        onConfirm={(reason) => {
          if (rejectTargetOrder) {
            rejectOrder.mutate({ orderId: rejectTargetOrder.id, reason });
            setRejectTargetOrder(null);
          }
        }}
        isSubmitting={rejectOrder.isPending}
      />
    </div>
  );
};

export default DashboardHome;
