import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Bell, Search, LogOut, User as UserIcon, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '@/services/api';
import toast from 'react-hot-toast';

const Topbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isClockedIn, setIsClockedIn] = useState(false);

  useEffect(() => {
    // Check if user is clocked in
    const checkStatus = async () => {
      try {
        if (!user) return;
        const res = await api.get(`/staff/time-logs?userId=${user.id}`);
        const logs = res.data.data;
        if (logs.length > 0 && !logs[0].clockOut) {
          setIsClockedIn(true);
        }
      } catch (err) {
        console.error(err);
      }
    };
    checkStatus();
  }, [user]);

  const toggleClock = async () => {
    try {
      if (isClockedIn) {
        await api.post(`/staff/${user?.id}/clock-out`);
        toast.success('Clocked out successfully');
        setIsClockedIn(false);
      } else {
        await api.post(`/staff/${user?.id}/clock-in`);
        toast.success('Clocked in successfully');
        setIsClockedIn(true);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-surface-card border-b border-border-default sticky top-0 z-20 flex items-center justify-between px-6 shadow-sm">
      
      {/* Left side: Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
          <input
            type="text"
            placeholder="Search orders, tables, or menu items..."
            className="w-full pl-10 pr-4 py-2 bg-surface-input border border-border-strong rounded-lg text-sm text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-all"
          />
        </div>
      </div>

      {/* Right side: Actions & Profile */}
      <div className="flex items-center space-x-4">
        {/* Clock In/Out */}
        <button 
          onClick={toggleClock}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors shadow-sm border ${
            isClockedIn 
              ? 'bg-status-success-bg text-status-success border-status-success/30 hover:bg-status-success/10' 
              : 'bg-surface-elevated text-content-secondary border-border-default hover:text-brand-primary'
          }`}
        >
          <Clock className="w-4 h-4" />
          {isClockedIn ? 'Clocked In' : 'Clock In'}
        </button>

        {/* Notifications */}
        <button className="relative p-2 text-content-secondary hover:text-brand-primary hover:bg-brand-primary/10 rounded-full transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-status-error rounded-full ring-2 ring-surface-card"></span>
        </button>

        <div className="h-6 w-px bg-border-strong mx-2"></div>

        <div className="flex items-center space-x-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-content-primary max-w-[150px] truncate">{user?.name || 'User'}</span>
            <span className="text-xs text-content-muted capitalize max-w-[150px] truncate" title={user?.roles?.join(', ')}>
              {user?.roles && user.roles.length > 2 
                ? `${user.roles[0]}, +${user.roles.length - 1} more` 
                : user?.roles?.join(', ') || 'Staff'}
            </span>
          </div>
          
          <div className="w-10 h-10 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-brand-primary" />
          </div>

          <button 
            onClick={handleLogout}
            title="Logout"
            className="p-2 text-content-secondary hover:text-status-error hover:bg-status-error-bg rounded-lg transition-colors ml-2"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
