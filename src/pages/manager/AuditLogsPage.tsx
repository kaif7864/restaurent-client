import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { ShieldAlert, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';
import { TableSkeleton } from '@/components/ui/Skeleton';

const getIcon = (level: string) => {
  switch (level) {
    case 'critical': return <ShieldAlert className="w-4 h-4 text-status-error" />;
    case 'warning': return <AlertTriangle className="w-4 h-4 text-status-warning" />;
    case 'info': return <Info className="w-4 h-4 text-brand-primary" />;
    default: return <CheckCircle className="w-4 h-4 text-status-success" />;
  }
};

const AuditLogsPage = () => {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: async () => {
      const res = await api.get('/staff/audit-logs');
      return res.data.data;
    }
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-display text-content-primary">System Audit Logs</h1>
        <p className="text-content-secondary mt-1">Track sensitive actions like voids, discounts, and table transfers.</p>
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-elevated border-b border-border-default text-content-muted text-sm uppercase tracking-wider">
              <th className="p-4 font-semibold w-48">Timestamp</th>
              <th className="p-4 font-semibold w-48">User</th>
              <th className="p-4 font-semibold">Action</th>
              <th className="p-4 font-semibold">Entity</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log: any) => (
              <tr key={log.id} className="border-b border-border-default hover:bg-surface-bg/50 transition-colors text-sm">
                <td className="p-4 text-content-secondary font-mono">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="p-4 text-content-primary font-bold">
                  {log.user?.name || 'System'}
                  <span className="block text-xs text-content-muted font-normal capitalize">{log.user?.roles?.join(', ')}</span>
                </td>
                <td className="p-4 text-content-primary">
                  <div className="flex items-center gap-2">
                    {getIcon(log.level || 'info')}
                    <span className="font-semibold">{log.action.replace('_', ' ')}</span>
                  </div>
                  {log.details && <p className="text-xs text-content-muted mt-1 break-words max-w-md">{JSON.stringify(log.details)}</p>}
                </td>
                <td className="p-4 text-content-secondary font-mono text-xs">{log.entityType} ({log.entityId})</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {isLoading && <div className="p-8"><TableSkeleton /></div>}
        {logs.length === 0 && !isLoading && (
          <div className="p-8 text-center text-content-muted">No audit logs found.</div>
        )}
      </Card>
    </div>
  );
};

export default AuditLogsPage;
