import React from 'react';
import { NavLink } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app.config';
import { useAuthStore } from '@/stores/authStore';
import { 
  LayoutDashboard, 
  MenuSquare, 
  LayoutGrid, 
  ShoppingCart, 
  ChefHat, 
  Settings,
  Users,
  BarChart2,
  CalendarClock,
  ClipboardList,
  CreditCard,
  Package,
  ShieldAlert
} from 'lucide-react';

type NavItem = { name: string; path: string; icon: React.ReactElement };

const ALL_NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard',    path: '/dashboard',     icon: <LayoutDashboard className="w-5 h-5" /> },
  { name: 'Profit & Loss',path: '/profit-loss',   icon: <BarChart2 className="w-5 h-5" /> },
  { name: 'Tax Report',   path: '/tax-report',    icon: <BarChart2 className="w-5 h-5" /> },
  { name: 'Menu',         path: '/menu',          icon: <MenuSquare className="w-5 h-5" /> },
  { name: 'Tables',       path: '/tables',        icon: <LayoutGrid className="w-5 h-5" /> },
  { name: 'POS',          path: '/pos',           icon: <ShoppingCart className="w-5 h-5" /> },
  { name: 'Order Status', path: '/order-status',  icon: <ClipboardList className="w-5 h-5" /> },
  { name: 'Order History',path: '/order-history', icon: <ClipboardList className="w-5 h-5" /> },
  { name: 'Checkout',     path: '/checkout',      icon: <CreditCard className="w-5 h-5" /> },
  ...(APP_CONFIG.features.reservations ? [{ name: 'Reservations', path: '/reservations', icon: <CalendarClock className="w-5 h-5" /> }] : []),
  ...(APP_CONFIG.features.reservations ? [{ name: 'Waitlist', path: '/waitlist', icon: <Users className="w-5 h-5" /> }] : []),
  ...(APP_CONFIG.features.inventory ? [{ name: 'Inventory', path: '/inventory', icon: <Package className="w-5 h-5" /> }] : []),
  { name: 'Suppliers',    path: '/suppliers',     icon: <Package className="w-5 h-5" /> },
  { name: 'Transactions', path: '/transactions',  icon: <BarChart2 className="w-5 h-5" /> },
  { name: 'Audit Logs',   path: '/audit-logs',    icon: <ShieldAlert className="w-5 h-5" /> },
  { name: 'Staff',        path: '/staff',         icon: <Users className="w-5 h-5" /> },
  { name: 'Payroll',      path: '/payroll',       icon: <CreditCard className="w-5 h-5" /> },
  { name: 'Schedule',     path: '/schedule',      icon: <CalendarClock className="w-5 h-5" /> },
  { name: 'Attendance',   path: '/attendance',    icon: <Users className="w-5 h-5" /> },
  { name: 'Feedback',     path: '/feedback',      icon: <ClipboardList className="w-5 h-5" /> },
  { name: 'My Orders',    path: '/my-orders',     icon: <ShoppingCart className="w-5 h-5" /> },
  { name: 'Tips',         path: '/tips',          icon: <CreditCard className="w-5 h-5" /> },
  { name: 'Settings',     path: '/settings',      icon: <Settings className="w-5 h-5" /> },
];

// What each role can see in the manager dashboard sidebar
const ROLE_NAV_MAP: Record<string, string[]> = {
  owner:   ['Dashboard', 'Profit & Loss', 'Tax Report', 'Menu', 'Tables', 'Order History', 'Reservations', 'Inventory', 'Suppliers', 'Transactions', 'Audit Logs', 'Staff', 'Payroll', 'Settings'],
  manager: ['Dashboard', 'Menu', 'Tables', 'POS', 'Order Status', 'Order History', 'Checkout', 'Reservations', 'Inventory', 'Transactions', 'Audit Logs', 'Staff', 'Schedule', 'Attendance', 'Feedback'],
  waiter:  ['Tables', 'POS', 'Order Status', 'My Orders', 'Tips'],
  host:    ['Tables', 'Reservations', 'Waitlist'],
  cashier: ['Checkout', 'Transactions'],
  busser:  ['Tables'],
  expo:    ['Order Status'],
};

const Sidebar = () => {
  const { user } = useAuthStore();
  const role = user?.role || 'waiter';

  const allowedNames = ROLE_NAV_MAP[role] ?? ROLE_NAV_MAP['waiter'];
  const navItems = ALL_NAV_ITEMS.filter(item => allowedNames.includes(item.name));

  return (
    <aside className="w-64 bg-sidebar-bg border-r border-sidebar-border h-screen sticky top-0 flex flex-col transition-all duration-300">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center mr-3 shadow-elevated">
          <ChefHat className="w-5 h-5 text-white" />
        </div>
        <span className="font-display font-bold text-xl text-white">
          {APP_CONFIG.name}
        </span>
      </div>

      {/* Role Badge */}
      <div className="px-6 py-3 border-b border-sidebar-border/50">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          {role.charAt(0).toUpperCase() + role.slice(1)} Panel
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive 
                ? 'bg-sidebar-item-active text-white shadow-sm' 
                : 'text-gray-400 hover:bg-sidebar-item hover:text-white'
              }
            `}
          >
            {React.cloneElement(item.icon as React.ReactElement, {
              className: `w-5 h-5 mr-3 transition-colors`
            })}
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-sidebar-border mt-auto">
        <div className="px-4 py-3 bg-black/20 rounded-lg border border-white/5">
          <p className="text-xs font-medium text-gray-300 uppercase tracking-wider">
            Restaurant POS
          </p>
          <p className="text-xs text-gray-500 mt-1">
            v{APP_CONFIG.version}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
