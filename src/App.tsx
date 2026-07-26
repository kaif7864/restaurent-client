import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import { useAuthStore } from './stores/authStore';
import { APP_CONFIG } from './config/app.config';
import { Toaster } from 'react-hot-toast';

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
import AttendancePage from './pages/staff/AttendancePage';
import SchedulePage from './pages/staff/SchedulePage';
import FeedbackPage from './pages/manager/FeedbackPage';
import StaffPage from './pages/staff/StaffPage';
import SettingsPage from './pages/manager/SettingsPage';
import DashboardHome from './pages/dashboard/DashboardHome';
import AnalyticsPage from './pages/analytics/AnalyticsPage';
import AuditLogsPage from './pages/manager/AuditLogsPage';
import TransactionsPage from './pages/manager/TransactionsPage';
import OrderHistoryPage from './pages/manager/OrderHistoryPage';

// Kitchen-side pages
import KDSPage from './pages/kds/KDSPage';
import KitchenInventoryPage from './pages/kds/KitchenInventoryPage';
import KitchenNotesPage from './pages/kds/KitchenNotesPage';



import CustomerApp from './pages/customer/CustomerApp';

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

  const roles = user.roles || [];
  
  if (roles.includes('owner') || roles.includes('manager')) {
    return <Navigate to="/dashboard" replace />;
  } else if (roles.includes('host')) {
    return <Navigate to="/reservations" replace />;
  } else if (roles.includes('waiter')) {
    return <Navigate to="/pos" replace />;
  } else if (roles.includes('bartender')) {
    return <Navigate to="/bar" replace />;
  } else if (roles.includes('cook') || roles.includes('kitchen')) {
    return <Navigate to="/kitchen" replace />;
  } else if (roles.includes('expo')) {
    return <Navigate to="/order-status" replace />;
  } else if (roles.includes('cashier')) {
    return <Navigate to="/checkout" replace />;
  } else if (roles.includes('busser')) {
    return <Navigate to="/tables" replace />;
  }
  
  return <Navigate to="/dashboard" replace />;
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
          <Route path="/q" element={<CustomerApp />} />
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
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="profit-loss" element={<ComingSoonPage />} />
            <Route path="tax-report" element={<ComingSoonPage />} />
            <Route path="suppliers" element={<ComingSoonPage />} />
            <Route path="payroll" element={<ComingSoonPage />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="feedback" element={<FeedbackPage />} />
            <Route path="my-orders" element={<ComingSoonPage />} />
            <Route path="tips" element={<ComingSoonPage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="pos" element={<POSPage />} />
            {/* Read-only order status — visible to waiter, manager, owner */}
            <Route path="order-status" element={<OrderStatusPage />} />
            {/* Managers/owners can also access the full KDS from their dashboard */}
            {APP_CONFIG.features.kds && <Route path="kds" element={<KDSPage />} />}
            <Route path="tables" element={<TablesPage />} />
            {/* ── Dashboards ── */}
            <Route path="staff" element={<StaffPage />} />
            <Route path="inventory" element={<KitchenInventoryPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="order-history" element={<OrderHistoryPage />} />
            <Route path="settings" element={<SettingsPage />} />
            {APP_CONFIG.features.reservations && <Route path="reservations" element={<ReservationsPage />} />}
            {APP_CONFIG.features.reservations && <Route path="waitlist" element={<WaitlistPage />} />}
            <Route path="checkout" element={<CheckoutPage />} />
          </Route>
        </Routes>
        <Toaster containerStyle={{ zIndex: 999999 }} position={APP_CONFIG.toast.position} toastOptions={{ duration: APP_CONFIG.toast.duration }} />
      </Router>
    </ErrorBoundary>
  );
}

export default App;
