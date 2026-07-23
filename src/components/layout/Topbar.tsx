import React from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Bell, Search, LogOut, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Topbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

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
        {/* Notifications */}
        <button className="relative p-2 text-content-secondary hover:text-brand-primary hover:bg-brand-primary/10 rounded-full transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-status-error rounded-full ring-2 ring-surface-card"></span>
        </button>

        <div className="h-6 w-px bg-border-strong mx-2"></div>

        {/* User Profile Area */}
        <div className="flex items-center space-x-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-content-primary">{user?.name || 'User'}</span>
            <span className="text-xs text-content-muted capitalize">{user?.role || 'Staff'}</span>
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
