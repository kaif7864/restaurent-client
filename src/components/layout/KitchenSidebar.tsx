import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app.config';
import { useAuthStore } from '@/stores/authStore';
import {
  ChefHat,
  ClipboardList,
  Package,
  StickyNote,
  LogOut,
} from 'lucide-react';

const getNavForRole = (role: string) => {
  if (role === 'bartender') {
    return [
      { name: 'Live Orders', path: '/bar', icon: <ClipboardList className="w-5 h-5" />, description: 'Active bar queue', end: true },
      { name: 'Bar Inventory', path: '/bar/inventory', icon: <Package className="w-5 h-5" />, description: 'Liquor & mixers stock', end: false },
    ];
  }
  return [
    { name: 'Live Orders', path: '/kitchen', icon: <ClipboardList className="w-5 h-5" />, description: 'Active kitchen queue', end: true },
    { name: 'Kitchen Inventory', path: '/kitchen/inventory', icon: <Package className="w-5 h-5" />, description: 'Ingredient stock levels', end: false },
  ];
};

const KitchenSidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-sidebar-bg border-r border-sidebar-border h-screen sticky top-0 flex flex-col">
      {/* Brand */}
      <div className="h-14 flex items-center px-5 border-b border-sidebar-border gap-3">
        <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center shadow-elevated">
          <ChefHat className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="font-display font-bold text-base text-white leading-none">{APP_CONFIG.name}</span>
          <p className="text-[10px] text-brand-primary font-semibold uppercase tracking-wider mt-0.5">Kitchen</p>
        </div>
      </div>

      {/* Chef Info */}
      <div className="px-5 py-4 border-b border-sidebar-border/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-primary/20 flex items-center justify-center border border-brand-primary/30">
            <ChefHat className="w-4 h-4 text-brand-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white leading-none">{user?.name || 'Chef'}</p>
            <p className="text-xs text-gray-400 mt-0.5 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Kitchen Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {getNavForRole(user?.role || 'cook').map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.end}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
              ${isActive
                ? 'bg-sidebar-item-active text-white shadow-sm'
                : 'text-gray-400 hover:bg-sidebar-item hover:text-white'
              }
            `}
          >
            {React.cloneElement(item.icon as React.ReactElement, {
              className: 'w-5 h-5 shrink-0'
            })}
            <div>
              <p className="leading-none">{item.name}</p>
              <p className="text-[10px] mt-0.5 opacity-60 leading-none">{item.description}</p>
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:bg-status-error/10 hover:text-status-error transition-all"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default KitchenSidebar;
