import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { Card } from '@/components/ui/Card';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import ZReportModal from '@/components/modals/ZReportModal';
import { 
  TrendingUp, Users, Activity, DollarSign, Clock, LayoutGrid, 
  ShoppingCart, Package, ArrowUpRight, ArrowDownRight, Sparkles, CheckCircle 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { APP_CONFIG } from '@/config/app.config';
import { useSettingsStore } from '@/stores/settingsStore';

const PremiumMetricCard = ({ title, value, subtext, icon: Icon, color, trend, trendValue }: any) => (
  <Card className={`relative overflow-hidden group hover:-translate-y-1.5 transition-all duration-500 hover:shadow-2xl border-border-default`}>
    <div className={`absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 opacity-20 rounded-full blur-3xl group-hover:opacity-40 transition-opacity duration-700 ${color}`} />
    
    <div className="relative z-10 flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-content-muted text-xs font-bold uppercase tracking-wider">
          <Icon className={`w-4 h-4 ${color.replace('bg-', 'text-')}`} />
          {title}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-status-success-bg text-status-success' : 'bg-status-error-bg text-status-error'}`}>
            {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {trendValue}%
          </div>
        )}
      </div>
      
      <div className="mt-2">
        <div className="text-4xl font-black text-content-primary tracking-tight font-display">
          {value}
        </div>
        <div className="text-xs font-semibold text-content-secondary mt-1">{subtext}</div>
      </div>
    </div>
  </Card>
);

const DashboardHome = () => {
  const { user } = useAuthStore();
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount).toFixed(2)}`;
  
  const [isZReportOpen, setIsZReportOpen] = useState(false);
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('today');

  const canViewFinancials = user?.roles?.some((r: string) => ['owner', 'manager'].includes(r));
  
  // Fetch Analytics Data
  const { data: metrics, isLoading: isMetricsLoading } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: async () => {
      const res = await api.get('/analytics/dashboard');
      return res.data.data;
    }
  });

  // Fetch Tables Data
  const { data: tables = [], isLoading: isTablesLoading } = useQuery({
    queryKey: ['tables-dashboard'],
    queryFn: async () => {
      const res = await api.get('/tables');
      return res.data.data;
    }
  });

  // Calculate live table metrics
  const occupiedTables = tables.filter((t: any) => t.status === 'occupied').length;
  const needsCleaning = tables.filter((t: any) => t.status === 'needs_cleaning').length;
  const available = tables.filter((t: any) => t.status === 'available').length;

  const showSkeleton = (!metrics && isMetricsLoading) || (!tables && isTablesLoading);

  // Custom Tooltip for Charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface-card border border-border-default shadow-xl rounded-xl p-3 flex flex-col gap-1">
          <p className="text-xs font-bold text-content-muted uppercase tracking-wider">{label}</p>
          <p className="text-lg font-black text-brand-primary">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  if (showSkeleton) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8 pb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1600px] mx-auto">
      
      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-brand-primary animate-pulse" />
            <span className="text-brand-primary font-bold text-sm uppercase tracking-wider">Live Command Center</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-display tracking-tight text-content-primary">
            Welcome back, {user?.name}
          </h1>
          <p className="text-content-secondary mt-2 text-base font-medium max-w-xl">
            Real-time insights and operational metrics for your restaurant.
          </p>
        </div>

          <div className="flex items-center gap-2 bg-surface-card p-1.5 rounded-xl border border-border-default shadow-sm">
            <select
              value={period}
              onChange={(e: any) => setPeriod(e.target.value)}
              className="bg-transparent text-sm font-bold text-content-primary px-2 py-1 outline-none cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          <button 
            onClick={() => {
              const csvContent = `Metric,Value\nToday's Sales,${metrics?.todaySales || 0}\nToday's Profit,${metrics?.todayProfit || 0}\nTotal Guests,${metrics?.todayGuests || 0}\nActive Orders,${metrics?.activeOrdersCount || 0}`;
              const blob = new Blob([csvContent], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `dashboard_metrics_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
            }}
            className="bg-surface-card hover:bg-surface-elevated text-content-primary border border-border-default px-3 py-2 rounded-xl text-sm font-bold shadow-sm transition-colors"
          >
            Export CSV
          </button>

          {canViewFinancials ? (
            <button 
              onClick={() => setIsZReportOpen(true)}
              className="bg-brand-primary text-white px-4 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-brand-secondary transition-colors"
            >
              Generate Z-Report
            </button>
          ) : null}
      </div>

      {/* ── TOP METRICS ROW ── */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${canViewFinancials ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-6`}>
        {canViewFinancials ? (
          <PremiumMetricCard 
            title="Today's Sales" 
            value={formatCurrency(metrics?.todaySales || 0)} 
            subtext="Total revenue generated"
            icon={DollarSign}
            color="bg-brand-primary"
            trend={Number(metrics?.salesGrowth) >= 0 ? 'up' : 'down'}
            trendValue={Math.abs(metrics?.salesGrowth || 0)}
          />
        ) : (
          <PremiumMetricCard 
            title="Orders Completed" 
            value={metrics?.todayOrdersCount || 0} 
            subtext="Total orders served today"
            icon={ShoppingCart}
            color="bg-brand-primary"
          />
        )}
        {canViewFinancials && (
          <PremiumMetricCard 
            title="Today's Profit" 
            value={formatCurrency(metrics?.todayProfit || 0)} 
            subtext="Sales minus COGS"
            icon={TrendingUp}
            color="bg-status-success"
          />
        )}
        <PremiumMetricCard 
          title="Total Guests" 
          value={metrics?.todayGuests || 0} 
          subtext="People served across all tables"
          icon={Users}
          color="bg-brand-secondary"
        />
        <PremiumMetricCard 
          title="Table Occupancy" 
          value={`${occupiedTables}/${tables.length}`} 
          subtext={`${available} tables available now`}
          icon={LayoutGrid}
          color="bg-status-warning"
        />
        <PremiumMetricCard 
          title="Active Orders" 
          value={metrics?.activeOrdersCount || 0} 
          subtext="Currently preparing in kitchen"
          icon={Activity}
          color="bg-status-success"
        />
      </div>

      {/* ── MAIN CHARTS & LISTS ROW ── */}
      <div className={`grid grid-cols-1 ${canViewFinancials ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-6`}>
        
        {/* Revenue Chart - FOR OWNER & MANAGER */}
        {canViewFinancials && (
        <Card className="lg:col-span-2 h-[420px] flex flex-col p-6 hover:shadow-lg transition-shadow border-border-default relative overflow-hidden group">
          <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl group-hover:bg-brand-primary/10 transition-all duration-700" />
          
          <div className="flex justify-between items-center mb-6 relative z-10">
            <h3 className="text-lg font-black font-display text-content-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-primary" /> 
              Revenue Trend <span className="text-sm font-medium text-content-muted ml-2">(Last 7 Days)</span>
            </h3>
            <div className="text-xs font-bold bg-surface-input px-3 py-1.5 rounded-lg text-content-secondary">
              Live Chart
            </div>
          </div>
          
          <div className="flex-1 w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics?.salesTrend || []} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#e5e7eb" vertical={false} opacity={0.5} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} dy={10} fontWeight={600} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} fontWeight={600} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ea580c', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#ea580c" 
                  strokeWidth={4} 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                  activeDot={{ r: 6, fill: '#ea580c', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        )}

        {/* Top Selling Items */}
        <Card className={`col-span-1 h-[420px] flex flex-col p-6 hover:shadow-lg transition-shadow border-border-default relative overflow-hidden group ${!canViewFinancials ? 'lg:col-span-2' : ''}`}>
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-brand-secondary/5 rounded-full blur-3xl group-hover:bg-brand-secondary/10 transition-all duration-700" />
          
          <h3 className="text-lg font-black font-display text-content-primary flex items-center gap-2 mb-6 relative z-10">
            <Package className="w-5 h-5 text-brand-secondary" /> 
            Top Sellers
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar relative z-10 pr-2">
            {(metrics?.topItems || []).map((item: any, idx: number) => (
              <div 
                key={idx} 
                className="group/item flex items-center gap-4 p-3.5 bg-surface-bg rounded-xl border border-border-default hover:border-brand-secondary/50 hover:shadow-md transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-surface-elevated flex items-center justify-center font-black text-content-muted group-hover/item:text-brand-secondary group-hover/item:bg-brand-secondary/10 transition-colors">
                  #{idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-content-primary text-sm truncate">{item.name}</p>
                  <p className="text-xs font-semibold text-content-muted flex items-center gap-1 mt-0.5">
                    <ShoppingCart className="w-3 h-3" /> {item.sold} ordered
                  </p>
                </div>
                <div className="font-black text-content-primary">
                  {formatCurrency(item.revenue)}
                </div>
              </div>
            ))}
            
            {(!metrics?.topItems || metrics.topItems.length === 0) && (
              <div className="h-full flex flex-col items-center justify-center text-content-muted">
                <Package className="w-12 h-12 mb-3 opacity-20" />
                <p className="font-medium">No sales data today</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* ── BOTTOM OPERATIONS ROW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Table Operations */}
        <Card className="flex flex-col p-6 border-border-default">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black font-display text-content-primary flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-status-warning" /> 
              Live Floor Operations
            </h3>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center justify-center p-4 bg-surface-bg rounded-2xl border border-border-default">
              <div className="text-3xl font-black text-status-success">{available}</div>
              <div className="text-xs font-bold text-content-muted uppercase tracking-wider mt-1">Available</div>
            </div>
            <div className="flex flex-col items-center justify-center p-4 bg-status-error-bg/50 rounded-2xl border border-status-error/20">
              <div className="text-3xl font-black text-status-error">{occupiedTables}</div>
              <div className="text-xs font-bold text-status-error uppercase tracking-wider mt-1">Occupied</div>
            </div>
            <div className="flex flex-col items-center justify-center p-4 bg-status-warning-bg/50 rounded-2xl border border-status-warning/20">
              <div className="text-3xl font-black text-status-warning">{needsCleaning}</div>
              <div className="text-xs font-bold text-status-warning uppercase tracking-wider mt-1">Cleaning</div>
            </div>
          </div>
        </Card>

        {/* Action Required */}
        <Card className="flex flex-col p-6 border-border-default bg-brand-primary/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-black font-display text-brand-primary flex items-center gap-2">
              <Clock className="w-5 h-5" /> 
              Attention Required
            </h3>
          </div>
          
          <div className="space-y-3">
            {needsCleaning > 0 ? (
              <div className="flex items-center justify-between p-4 bg-surface-card rounded-xl border border-status-warning/30 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-status-warning-bg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-status-warning" />
                  </div>
                  <div>
                    <p className="font-bold text-content-primary">Tables Need Cleaning</p>
                    <p className="text-xs font-semibold text-content-muted">{needsCleaning} tables are waiting to be cleaned.</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-status-warning text-white font-bold text-sm rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  View Floor
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-surface-card rounded-xl border border-border-default">
                <div className="w-10 h-10 rounded-full bg-status-success-bg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-status-success" />
                </div>
                <div>
                  <p className="font-bold text-content-primary">All clear!</p>
                  <p className="text-xs font-semibold text-content-muted">No immediate actions required on the floor.</p>
                </div>
              </div>
            )}
          </div>
        </Card>

      </div>
      
      <ZReportModal 
        isOpen={isZReportOpen} 
        onClose={() => setIsZReportOpen(false)} 
      />
    </div>
  );
};

export default DashboardHome;
