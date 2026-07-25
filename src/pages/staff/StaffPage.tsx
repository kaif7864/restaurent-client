import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Plus, Edit2, Trash2, Shield, Mail, Key, User, Lock, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import StaffModal from '@/components/modals/StaffModal';
import { useAuthStore } from '@/stores/authStore';

interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
  isActive: boolean;
}

const ROLES = ['owner', 'manager', 'host', 'waiter', 'bartender', 'cook', 'expo', 'busser', 'cashier', 'delivery', 'inventory_manager', 'accountant', 'floor_manager'];

const StaffPage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isOwner = user?.roles?.includes('owner');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);

  const [activeTab, setActiveTab] = useState<'directory' | 'timelogs'>('directory');

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => {
      const res = await api.get('/staff');
      return res.data.data as User[];
    },
    enabled: activeTab === 'directory'
  });

  const { data: timeLogs = [], isLoading: isLoadingLogs } = useQuery({
    queryKey: ['timeLogs'],
    queryFn: async () => {
      const res = await api.get('/staff/time-logs');
      return res.data.data;
    },
    enabled: activeTab === 'timelogs'
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/staff/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Staff member deleted');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete staff');
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Staff Management</h1>
          <p className="text-content-secondary">Manage your team and track hours.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex bg-surface-card p-1 rounded-xl border border-border-default">
            <button
              onClick={() => setActiveTab('directory')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'directory' ? 'bg-surface-elevated text-brand-primary shadow-sm' : 'text-content-secondary hover:text-content-primary'}`}
            >
              Directory
            </button>
            <button
              onClick={() => setActiveTab('timelogs')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'timelogs' ? 'bg-surface-elevated text-brand-primary shadow-sm' : 'text-content-secondary hover:text-content-primary'}`}
            >
              Time Logs
            </button>
          </div>
          {isOwner && (
            <button 
              onClick={() => { setEditingUser({ roles: ['waiter'], isActive: true }); setIsModalOpen(true); }}
              className="ui-button ui-button-md bg-brand-primary text-white"
            >
              <Plus className="w-5 h-5 mr-1" /> Add Staff
            </button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        {activeTab === 'directory' ? (
          <>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-border-default text-content-muted text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold">Email</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((user: any) => (
                  <tr key={user.id} className="border-b border-border-default hover:bg-surface-bg/80 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center font-black text-brand-primary border border-brand-primary/20 shrink-0 shadow-sm transition-transform group-hover:scale-105">
                          {user.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-content-primary">{user.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-content-secondary">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-content-muted" /> {user.email}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {user.roles?.slice(0, 3).map((r: string) => (
                          <span key={r} className="px-2 py-0.5 bg-surface-bg border border-border-default rounded text-[10px] font-bold uppercase text-content-secondary whitespace-nowrap shadow-sm">
                            {r.replace('_', ' ')}
                          </span>
                        ))}
                        {(user.roles?.length || 0) > 3 && (
                          <span className="px-2 py-0.5 bg-surface-elevated border border-border-default rounded text-[10px] font-bold uppercase text-content-secondary shadow-sm" title={user.roles.slice(3).join(', ')}>
                            +{(user.roles?.length || 0) - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded-full ${user.isActive ? 'bg-status-success-bg text-status-success' : 'bg-status-error-bg text-status-error'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {isOwner ? (
                      <td className="p-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <button 
                            onClick={() => { setEditingUser(user); setIsModalOpen(true); }}
                            className="p-2 hover:bg-surface-elevated text-content-secondary hover:text-brand-primary rounded-lg transition-colors"
                            title="Edit Staff"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              if(window.confirm('Are you sure you want to delete this staff member?')) {
                                deleteMutation.mutate(user.id);
                              }
                            }}
                            className="p-2 hover:bg-status-error-bg text-content-secondary hover:text-status-error rounded-lg transition-colors"
                            title="Delete Staff"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    ) : (
                      <td className="p-4"></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {staff.length === 0 && !isLoading && (
              <div className="p-8 text-center text-content-muted">No staff found. Add one above!</div>
            )}
          </>
        ) : (
          <>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated border-b border-border-default text-content-muted text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Clock In</th>
                  <th className="p-4 font-semibold">Clock Out</th>
                  <th className="p-4 font-semibold">Duration (hrs)</th>
                </tr>
              </thead>
              <tbody>
                {timeLogs.map((log: any) => {
                  const inTime = new Date(log.clockIn);
                  const outTime = log.clockOut ? new Date(log.clockOut) : null;
                  const duration = outTime ? ((outTime.getTime() - inTime.getTime()) / (1000 * 60 * 60)).toFixed(2) : '-';
                  
                  return (
                    <tr key={log.id} className="border-b border-border-default hover:bg-surface-bg/80 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-surface-elevated flex items-center justify-center font-bold text-content-primary border border-border-default shrink-0">
                            {log.user?.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <span className="font-bold text-content-primary">{log.user?.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {log.user?.roles?.slice(0, 2).map((r: string) => (
                            <span key={r} className="px-1.5 py-0.5 bg-surface-bg border border-border-default rounded text-[9px] font-bold uppercase text-content-secondary">
                              {r.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-content-secondary text-sm">
                        <div className="flex flex-col">
                          <span className="font-medium text-content-primary">{inTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          <span className="text-xs">{inTime.toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="p-4 text-content-secondary text-sm">
                        {outTime ? (
                          <div className="flex flex-col">
                            <span className="font-medium text-content-primary">{outTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            <span className="text-xs">{outTime.toLocaleDateString()}</span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-status-warning/10 text-status-warning border border-status-warning/20 rounded-md text-xs font-bold animate-pulse">
                            <Clock className="w-3 h-3" /> Active Now
                          </span>
                        )}
                      </td>
                      <td className="p-4 font-mono font-bold text-content-primary">
                        {duration !== '-' ? `${duration}h` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {timeLogs.length === 0 && !isLoadingLogs && (
              <div className="p-8 text-center text-content-muted">No time logs recorded yet.</div>
            )}
          </>
        )}
      </Card>

      <StaffModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingUser(null); }} 
        editingUser={editingUser} 
      />
    </div>
  );
};

export default StaffPage;
