import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import { useAuthStore } from './stores/authStore';
import { APP_CONFIG } from './config/app.config';

import DashboardLayout from './components/layout/DashboardLayout';
import KitchenLayout from './components/layout/KitchenLayout';

// Reception-side pages
import MenuPage from './pages/menu/MenuPage';
import POSPage from './pages/pos/POSPage';
import OrderStatusPage from './pages/pos/OrderStatusPage';
import CheckoutPage from './pages/pos/CheckoutPage';
import TablesPage from './pages/tables/TablesPage';
import ReservationsPage from './pages/host/ReservationsPage';
import WaitlistPage from './pages/host/WaitlistPage';
import ComingSoonPage from './pages/ComingSoonPage';
import AnalyticsPage from './pages/manager/AnalyticsPage';
import StaffPage from './pages/manager/StaffPage';
import SettingsPage from './pages/manager/SettingsPage';

// Kitchen-side pages
import KDSPage from './pages/kds/KDSPage';
import KitchenInventoryPage from './pages/kds/KitchenInventoryPage';
import KitchenNotesPage from './pages/kds/KitchenNotesPage';

// ─── Dashboard Home (reception side) ─────────────────────────────────────────
const DashboardHome = () => {
  const { user } = useAuthStore();
  return (
    <div className="bg-surface-card p-6 rounded-xl shadow-card border border-border-default">
      <h1 className="text-3xl font-display font-bold mb-4 text-content-primary">
        Welcome back, {user?.name}!
      </h1>
      <p className="text-content-secondary">
        This is your central command center. Select a module from the sidebar to begin.
      </p>
    </div>
  );
};

// ─── Route Guards ─────────────────────────────────────────────────────────────

/** Redirects unauthenticated users to /login. */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

/**
 * Smart redirect after login based on role:
 *   kitchen → /kitchen (dedicated KDS dashboard)
 *   all others → /dashboard (reception dashboard)
 */
const RoleRouter = () => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'owner':
    case 'manager':
      return <Navigate to="/dashboard" replace />;
    case 'host':
      return <Navigate to="/reservations" replace />;
    case 'waiter':
      return <Navigate to="/pos" replace />;
    case 'bartender':
      return <Navigate to="/bar" replace />;
    case 'cook':
      return <Navigate to="/kitchen" replace />;
    case 'expo':
      return <Navigate to="/expo" replace />;
    case 'cashier':
      return <Navigate to="/checkout" replace />;
    case 'busser':
      return <Navigate to="/tables" replace />;
    default:
      // Fallback for legacy 'kitchen'
      if (user.role === 'kitchen') return <Navigate to="/kitchen" replace />;
      return <Navigate to="/dashboard" replace />;
  }
};

import { ErrorBoundary } from './components/common/ErrorBoundary';

// ─── App ─────────────────────────────────────────────────────────────────────
const isElectron = window.navigator.userAgent.toLowerCase().includes('electron');
const Router = isElectron ? HashRouter : BrowserRouter;

function App() {
  return (
    <ErrorBoundary>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true } as any}>
        <Routes>
          {/* ── Public Routes ── */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* ── Smart Root Redirect ── */}
          <Route path="/" element={<RoleRouter />} />

          {/* ── Kitchen Staff Dashboard (/kitchen) ── */}
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute>
                <KitchenLayout />
              </ProtectedRoute>
            }
          >
            {/* Index = Live KDS with full write access */}
            <Route index element={<KDSPage />} />
            <Route path="inventory" element={<KitchenInventoryPage />} />
            <Route path="notes" element={<KitchenNotesPage />} />
          </Route>

          <Route
            path="/bar"
            element={
              <ProtectedRoute>
                <KitchenLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<KDSPage />} />
          </Route>

          <Route
            path="/expo"
            element={
              <ProtectedRoute>
                <KitchenLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<KDSPage />} />
          </Route>

          {/* ── Reception / Manager Dashboard (/dashboard, /pos, /menu, etc.) ── */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="pos" element={<POSPage />} />
            {/* Read-only order status — visible to waiter, manager, owner */}
            <Route path="order-status" element={<OrderStatusPage />} />
            {/* Managers/owners can also access the full KDS from their dashboard */}
            {APP_CONFIG.features.kds && <Route path="kds" element={<KDSPage />} />}
            <Route path="tables" element={<TablesPage />} />
            {/* ── Dashboards ── */}
            <Route path="staff" element={<StaffPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            {APP_CONFIG.features.reservations && <Route path="reservations" element={<ReservationsPage />} />}
            {APP_CONFIG.features.reservations && <Route path="waitlist" element={<WaitlistPage />} />}
            <Route path="checkout" element={<CheckoutPage />} />
          </Route>
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
