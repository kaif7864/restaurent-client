import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useQuery } from '@tanstack/react-query';
import { useSocket } from '@/hooks/useSocket';
import { 
  Bell, Search, LogOut, User as UserIcon, Clock, 
  CheckCircle, AlertCircle, Sparkles, ChevronRight, X, PhoneCall, Check
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOrderLockStore } from '@/stores/orderLockStore';
import api from '@/services/api';
import toast from 'react-hot-toast';
import RejectionReasonModal from '@/components/modals/RejectionReasonModal';

const Topbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { lockOrder, unlockOrder, isOrderLocked } = useOrderLockStore();
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [waiterCalls, setWaiterCalls] = useState<any[]>([]);
  const [rejectTargetOrder, setRejectTargetOrder] = useState<any>(null);
  const [isRejecting, setIsRejecting] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);

  // Click Outside Listener Hook for Notification Dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const isManagerOrOwner = user?.roles?.some((r: string) => ['owner', 'manager'].includes(r));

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

  // Query live orders requiring approval or action
  const { data: allOrders = [], refetch: refetchOrders } = useQuery({
    queryKey: ['topbar-notifications-orders'],
    queryFn: async () => {
      const res = await api.get('/orders');
      return res.data.data || [];
    },
    refetchInterval: 5000
  });

  // Query live tables needing cleaning
  const { data: tables = [], refetch: refetchTables } = useQuery({
    queryKey: ['topbar-notifications-tables'],
    queryFn: async () => {
      const res = await api.get('/tables');
      return res.data.data || [];
    },
    refetchInterval: 5000
  });

  // Socket listener for real-time alerts (Orders, Tables & Waiter Calls)
  useSocket((data: any) => {
    refetchOrders();
    refetchTables();
    if (data?.event === 'waiter-called' || data?.tableName) {
      const rawName = (data?.tableName || '01').split('_old_')[0].replace(/^Table\s*/i, '').replace(/^T-?/i, '');
      const tableName = `T-${rawName}`;
      toast.success(`🔔 Table ${tableName} called for a waiter!`, { duration: 6000, id: `call-${data?.tableId || Date.now()}` });
      setWaiterCalls(prev => [
        { id: Date.now(), tableName, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ...prev.filter(c => c.tableName !== tableName).slice(0, 9)
      ]);
    }
  });

  const pendingApprovalOrders = allOrders.filter((o: any) =>
    o.status === 'pending_approval' || o.items?.some((i: any) => i.status === 'pending_approval')
  );

  const tablesNeedingCleaning = tables.filter((t: any) => t.status === 'needs_cleaning');

  const totalNotifications = 
    (isManagerOrOwner ? pendingApprovalOrders.length : 0) + 
    tablesNeedingCleaning.length + 
    waiterCalls.length;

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

  const handleApproveOrder = async (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOrderLocked(orderId)) return;
    lockOrder(orderId);
    setShowNotifications(false);
    try {
      await api.put(`/orders/${orderId}/status`, { status: 'sent' });
      toast.success('Order Approved & Sent to Kitchen!');
      refetchOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to approve order');
    } finally {
      unlockOrder(orderId);
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (!rejectTargetOrder) return;
    const orderId = rejectTargetOrder.id;
    if (isOrderLocked(orderId)) return;
    lockOrder(orderId);
    setIsRejecting(true);
    setShowNotifications(false);
    try {
      await api.put(`/orders/${orderId}/status`, { status: 'voided', rejectionReason: reason });
      toast.error('Re-ordered items rejected');
      refetchOrders();
      setRejectTargetOrder(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reject order');
    } finally {
      setIsRejecting(false);
      unlockOrder(orderId);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dismissWaiterCall = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setWaiterCalls(prev => prev.filter(c => c.id !== id));
  };

  return (
    <header className="h-16 bg-surface-card border-b border-border-default sticky top-0 z-30 flex items-center justify-between px-6 shadow-sm">
      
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
      <div className="flex items-center space-x-4 relative">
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

        {/* ── FUNCTIONAL BELL NOTIFICATION BUTTON ── */}
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative p-2 rounded-full transition-colors ${
              totalNotifications > 0 
                ? 'text-brand-primary bg-brand-primary/10 hover:bg-brand-primary/20' 
                : 'text-content-secondary hover:text-brand-primary hover:bg-brand-primary/10'
            }`}
            title="Live Notifications"
          >
            <Bell className="w-5 h-5" />
            {totalNotifications > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-status-error text-white font-black text-[10px] rounded-full flex items-center justify-center px-1 ring-2 ring-surface-card animate-pulse">
                {totalNotifications}
              </span>
            )}
          </button>

          {/* ── NOTIFICATION DROPDOWN POPOVER ── */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-96 bg-surface-card border border-border-default rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-4 bg-surface-elevated border-b border-border-default flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-brand-primary" />
                  <span className="font-bold text-sm text-content-primary">Notifications</span>
                  {totalNotifications > 0 && (
                    <span className="bg-status-error text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {totalNotifications} New
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="text-content-muted hover:text-content-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-border-default">
                
                {/* 🛎️ WAITER CALL NOTIFICATIONS (Highest Priority for Waiters & Staff) */}
                {waiterCalls.map((call: any) => (
                  <div 
                    key={call.id}
                    className="p-3.5 bg-brand-primary/5 hover:bg-brand-primary/10 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-status-error/15 text-status-error flex items-center justify-center animate-pulse">
                        <PhoneCall className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-content-primary">
                          Table {call.tableName} — Called Waiter
                        </p>
                        <p className="text-[11px] text-content-secondary mt-0.5">
                          Assistance requested at {call.time}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => dismissWaiterCall(call.id, e)}
                      className="px-2.5 py-1 bg-surface-card hover:bg-status-success hover:text-white border border-border-default rounded-lg text-[10px] font-bold text-content-primary transition-colors"
                    >
                      Attended ✓
                    </button>
                  </div>
                ))}

                {/* MANAGER / OWNER ONLY ORDER APPROVAL NOTIFICATIONS */}
                {isManagerOrOwner && pendingApprovalOrders.map((order: any) => (
                  <div 
                    key={order.id}
                    onClick={() => {
                      setShowNotifications(false);
                      navigate('/order-status');
                    }}
                    className="p-3.5 hover:bg-surface-bg transition-colors cursor-pointer flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-status-error animate-ping" />
                        <span className="font-bold text-xs text-content-primary">
                          Table {order.table?.name || 'Takeout'} — Order Approval
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-content-muted">
                        #{order.id.slice(0, 6).toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs text-content-secondary">
                      {order.items?.length || 0} item(s) pending manager approval
                    </p>

                    <div className="flex items-center gap-2 mt-1">
                      <button
                        disabled={isOrderLocked(order.id)}
                        onClick={(e) => handleApproveOrder(order.id, e)}
                        className="flex-1 bg-status-success text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs hover:bg-status-success/90 transition-colors flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> Approve
                      </button>
                      <button
                        disabled={isOrderLocked(order.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setRejectTargetOrder(order);
                        }}
                        className="flex-1 bg-status-error-bg text-status-error border border-status-error/30 text-xs font-bold px-3 py-1.5 rounded-lg shadow-xs hover:bg-status-error hover:text-white transition-colors flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <X className="w-3.5 h-3.5 stroke-[3]" /> Reject
                      </button>
                    </div>
                  </div>
                ))}

                {/* TABLES NEEDING CLEANING */}
                {tablesNeedingCleaning.map((t: any) => (
                  <div 
                    key={t.id}
                    onClick={() => {
                      setShowNotifications(false);
                      navigate('/tables');
                    }}
                    className="p-3.5 hover:bg-surface-bg transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-status-warning" />
                      <div>
                        <p className="text-xs font-bold text-content-primary">Table {t.name || t.number} Needs Cleaning</p>
                        <p className="text-[11px] text-content-muted">Busser attention required</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-content-muted" />
                  </div>
                ))}

                {totalNotifications === 0 && (
                  <div className="p-8 text-center flex flex-col items-center justify-center text-content-muted gap-2">
                    <CheckCircle className="w-8 h-8 text-status-success opacity-40" />
                    <p className="text-xs font-bold text-content-primary">All Caught Up!</p>
                    <p className="text-[11px]">No active notifications or waiter calls right now.</p>
                  </div>
                )}
              </div>

              <div className="p-2.5 bg-surface-bg border-t border-border-default text-center">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    navigate('/order-status');
                  }}
                  className="text-xs font-bold text-brand-primary hover:underline"
                >
                  View All Orders & Activities →
                </button>
              </div>
            </div>
          )}
        </div>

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

      <RejectionReasonModal
        isOpen={!!rejectTargetOrder}
        onClose={() => setRejectTargetOrder(null)}
        onConfirm={handleConfirmReject}
        isSubmitting={isRejecting}
      />
    </header>
  );
};

export default Topbar;
