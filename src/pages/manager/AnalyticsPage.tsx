import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { TrendingUp, Users, DollarSign, Activity } from 'lucide-react';

const AnalyticsPage = () => {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const res = await api.get('/analytics/dashboard');
      return res.data.data;
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Dashboard & Analytics</h1>
          <p className="text-content-secondary">Overview of your restaurant's performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-content-muted text-sm font-semibold uppercase tracking-wider">
            <DollarSign className="w-4 h-4 text-brand-primary" /> Today's Sales
          </div>
          <div className="text-3xl font-bold text-content-primary">₹{metrics?.todaySales?.toFixed(2) || '0.00'}</div>
          <div className={`text-xs font-semibold flex items-center gap-1 ${Number(metrics?.salesGrowth) >= 0 ? 'text-status-success' : 'text-status-error'}`}>
            <TrendingUp className="w-3 h-3" /> {metrics?.salesGrowth || 0}% vs yesterday
          </div>
        </Card>
        
        <Card className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-content-muted text-sm font-semibold uppercase tracking-wider">
            <Users className="w-4 h-4 text-brand-secondary" /> Total Guests
          </div>
          <div className="text-3xl font-bold text-content-primary">{metrics?.todayGuests || 0}</div>
          <div className="text-xs text-content-muted font-semibold">Today</div>
        </Card>

        <Card className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-content-muted text-sm font-semibold uppercase tracking-wider">
            <Activity className="w-4 h-4 text-status-warning" /> Active Orders
          </div>
          <div className="text-3xl font-bold text-content-primary">{metrics?.activeOrdersCount || 0}</div>
          <div className="text-xs text-content-muted font-semibold">Currently being prepared</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="h-64 flex items-center justify-center border-dashed border-2 bg-surface-bg/50">
          <p className="text-content-muted font-semibold">Sales Chart (Coming Soon)</p>
        </Card>
        <Card className="h-64 flex items-center justify-center border-dashed border-2 bg-surface-bg/50">
          <p className="text-content-muted font-semibold">Top Selling Items (Coming Soon)</p>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPage;
