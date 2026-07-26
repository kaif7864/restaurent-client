import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import { 
  TrendingUp, DollarSign, ShoppingCart, Users, Package, 
  BarChart2, PieChart as PieChartIcon, Calendar, ArrowUpRight, 
  ArrowDownRight, Download, Layers, CreditCard, Utensils
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { useSettingsStore } from '@/stores/settingsStore';

const COLOR_PALETTE = ['#ea580c', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const AnalyticsMetricCard = ({ title, value, subtext, icon: Icon, trend, trendValue }: any) => (
  <Card className="p-5 border-border-default hover:border-brand-primary/40 transition-all shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[10px] font-black text-content-muted uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-black font-display text-content-primary tracking-tight mt-1">{value}</h3>
      </div>
      <div className="p-3 rounded-xl bg-brand-primary/10 text-brand-primary">
        <Icon className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-center justify-between text-xs border-t border-border-default pt-2.5">
      <span className="text-content-secondary font-medium text-[11px]">{subtext}</span>
      {trend && (
        <span className={`inline-flex items-center font-bold px-2 py-0.5 rounded-full text-[11px] ${
          trend === 'up' ? 'bg-status-success-bg text-status-success' : 'bg-status-error-bg text-status-error'
        }`}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
          {trendValue}%
        </span>
      )}
    </div>
  </Card>
);

const AnalyticsPage = () => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const formatCurrency = (amount: number) =>
    `${getCurrencySymbol()}${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week');

  // Fetch Real Backend Analytics Data
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['analytics-full', timeRange],
    queryFn: async () => {
      const res = await api.get(`/analytics/dashboard?period=${timeRange}`);
      return res.data.data;
    }
  });

  if (isLoading) return <DashboardSkeleton />;

  // Real Category Data with Color Assignment
  const categoryData = (metrics?.categoryBreakdown || []).map((cat: any, idx: number) => ({
    ...cat,
    color: COLOR_PALETTE[idx % COLOR_PALETTE.length]
  }));

  // Real Peak Hours Data
  const peakHoursData = metrics?.peakHoursData || [];

  // Real Payment Method Data
  const paymentMethodData = (metrics?.paymentMethodData || []).map((pm: any) => ({
    ...pm,
    formattedAmount: formatCurrency(pm.amount)
  }));

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
      
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-border-default">
        <div>
          <h1 className="text-2xl font-black font-display text-content-primary flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-primary/10 flex items-center justify-center">
              <BarChart2 className="w-5 h-5 text-brand-primary" />
            </div>
            Analytics & Reports Center
          </h1>
          <p className="text-xs text-content-secondary mt-0.5 font-medium">
            Real-time sales trends, hourly peak load, menu category breakdown, and payment analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-surface-card border border-border-default rounded-xl shadow-xs overflow-hidden">
            <Calendar className="w-4 h-4 text-content-muted ml-3" />
            <select
              value={timeRange}
              onChange={(e: any) => setTimeRange(e.target.value)}
              className="bg-transparent text-xs font-bold text-content-primary px-3 py-2 outline-none cursor-pointer"
            >
              <option value="today">Today (24h)</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>

          <button 
            onClick={() => {
              const csvContent = `Metric,Value\nTotal Revenue,${metrics?.todaySales || 0}\nEstimated Profit,${metrics?.todayProfit || 0}\nTotal Guests,${metrics?.todayGuests || 0}\nTotal Orders,${metrics?.todayOrdersCount || 0}`;
              const blob = new Blob([csvContent], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `analytics_report_${timeRange}_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
            }}
            className="flex items-center gap-1.5 bg-brand-primary hover:bg-brand-primary/90 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* ── REAL METRICS CARDS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticsMetricCard 
          title="Total Revenue" 
          value={formatCurrency(metrics?.todaySales || 0)} 
          subtext="Gross sales before tax & discounts"
          icon={DollarSign}
          trend={Number(metrics?.salesGrowth || 0) >= 0 ? 'up' : 'down'}
          trendValue={Math.abs(Number(metrics?.salesGrowth || 0))}
        />
        <AnalyticsMetricCard 
          title="Estimated Net Profit" 
          value={formatCurrency(metrics?.todayProfit || 0)} 
          subtext="Revenue minus item cost price (COGS)"
          icon={TrendingUp}
        />
        <AnalyticsMetricCard 
          title="Total Guests Served" 
          value={metrics?.todayGuests || 0} 
          subtext="Recorded table guest count"
          icon={Users}
        />
        <AnalyticsMetricCard 
          title="Average Order Value" 
          value={formatCurrency((metrics?.todaySales || 0) / Math.max(1, metrics?.todayOrdersCount || 1))} 
          subtext="Per order average ticket size"
          icon={ShoppingCart}
        />
      </div>

      {/* ── MAIN CHARTS ROW 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue & Sales Trend Chart (2 Cols) */}
        <Card className="lg:col-span-2 p-6 border-border-default flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-black font-display text-content-primary flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-primary" /> 
                Revenue & Sales Performance Trend
              </h3>
              <p className="text-xs text-content-secondary mt-0.5">Chronological sales progression over selected timeframe</p>
            </div>
            <span className="text-xs font-bold bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full border border-brand-primary/20 capitalize">
              {timeRange === 'today' ? '24 Hour View' : timeRange === 'month' ? '30 Day View' : '7 Day View'}
            </span>
          </div>

          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics?.salesTrend || []} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} opacity={0.6} />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} dy={5} fontWeight={600} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} fontWeight={600} />
                <Tooltip 
                  formatter={(value: any) => [formatCurrency(value), 'Sales Revenue']}
                  contentStyle={{ backgroundColor: 'var(--color-surface-card)', borderRadius: '12px', border: '1px solid var(--color-border-default)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#ea580c" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#analyticsSalesGrad)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Real Category Breakdown Donut Chart (1 Col) */}
        <Card className="p-6 border-border-default flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-black font-display text-content-primary flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-brand-secondary" /> 
              Sales by Category
            </h3>
            <p className="text-xs text-content-secondary mt-0.5">Item sales volume across menu categories</p>
          </div>

          {categoryData.length > 0 ? (
            <>
              <div className="h-[220px] w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [`${value} qty`, 'Sold']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-border-default">
                {categoryData.map((cat: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-content-secondary font-medium truncate">{cat.name}</span>
                    <span className="font-bold text-content-primary ml-auto">{cat.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center text-content-muted gap-2">
              <Utensils className="w-8 h-8 opacity-20" />
              <p className="text-xs font-bold">No Category Data</p>
              <p className="text-[11px]">Orders in this period will populate category share.</p>
            </div>
          )}
        </Card>
      </div>

      {/* ── ROW 2: PEAK HOURS & TOP SELLERS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Peak Hours Sales Bar Chart (2 Cols) */}
        <Card className="lg:col-span-2 p-6 border-border-default">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-black font-display text-content-primary flex items-center gap-2">
                <Layers className="w-5 h-5 text-status-warning" /> 
                Peak Hourly Sales Load
              </h3>
              <p className="text-xs text-content-secondary mt-0.5">Order volume & revenue breakdown by hour of day</p>
            </div>
            <span className="text-xs font-bold text-content-muted bg-surface-input px-2.5 py-1 rounded-md">
              Hourly Distribution
            </span>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHoursData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} opacity={0.6} />
                <XAxis dataKey="hour" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} fontWeight={600} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} fontWeight={600} />
                <Tooltip formatter={(value: any) => [formatCurrency(value), 'Sales Revenue']} />
                <Bar dataKey="sales" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Real Top Selling Items (1 Col) */}
        <Card className="p-6 border-border-default flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-black font-display text-content-primary flex items-center gap-2">
              <Package className="w-5 h-5 text-brand-primary" /> 
              Top Performing Items
            </h3>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-1">
            {(metrics?.topItems || []).slice(0, 5).map((item: any, idx: number) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-surface-bg rounded-xl border border-border-default hover:border-brand-primary/30 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-brand-primary/10 text-brand-primary font-black text-xs flex items-center justify-center flex-shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-content-primary truncate">{item.name}</p>
                    <p className="text-[11px] text-content-muted">{item.sold} items sold</p>
                  </div>
                </div>
                <span className="text-xs font-black text-brand-primary font-display flex-shrink-0 ml-2">
                  {formatCurrency(item.revenue)}
                </span>
              </div>
            ))}

            {(!metrics?.topItems || metrics.topItems.length === 0) && (
              <div className="text-center py-12 text-xs text-content-muted font-medium flex flex-col items-center gap-2">
                <Package className="w-8 h-8 opacity-20" />
                No items sold in this timeframe.
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* ── ROW 3: REAL PAYMENT METHODS BREAKDOWN ── */}
      <Card className="p-6 border-border-default">
        <h3 className="text-sm font-black font-display text-content-primary flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-status-success" /> Payment Method Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {paymentMethodData.map((pm: any, i: number) => (
            <div key={i} className="p-4 bg-surface-bg rounded-2xl border border-border-default flex justify-between items-center hover:border-brand-primary/30 transition-colors">
              <div>
                <p className="text-xs font-black text-content-primary uppercase tracking-wider">{pm.method}</p>
                <p className="text-[11px] text-content-muted mt-0.5">{pm.percentage}% of overall revenue</p>
              </div>
              <span className="text-base font-black text-brand-primary font-display">{pm.formattedAmount}</span>
            </div>
          ))}

          {paymentMethodData.length === 0 && (
            <div className="col-span-3 text-center py-4 text-xs text-content-muted font-medium">
              No payments recorded in selected timeframe.
            </div>
          )}
        </div>
      </Card>

    </div>
  );
};

export default AnalyticsPage;
