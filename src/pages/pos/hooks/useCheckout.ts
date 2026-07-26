import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { useSettingsStore } from '@/stores/settingsStore';

export const useCheckout = () => {
  const queryClient = useQueryClient();
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const taxRate = useSettingsStore(state => state.settings?.taxRate ?? 5) / 100;
  
  const formatCurrency = (amount: number) => {
    return `${getCurrencySymbol()}${Number(amount).toFixed(2)}`;
  };
  
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi'>('cash');
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [discountPercent, setDiscountPercent] = useState<string>('');
  const [tipAmount, setTipAmount] = useState<string>('');
  const [selectedItemsForPayment, setSelectedItemsForPayment] = useState<Set<string>>(new Set());

  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isCashfreeModalOpen, setIsCashfreeModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const { data: activeSessions = [], isLoading } = useQuery({
    queryKey: ['activeSessions'],
    queryFn: async () => {
      const res = await api.get('/sessions/active');
      return res.data.data;
    }
  });

  const { data: allActiveOrders = [] } = useQuery({
    queryKey: ['activeOrders'],
    queryFn: async () => {
      const res = await api.get('/orders?type=all');
      return res.data.data;
    }
  });

  const payDirectOrder = useMutation({
    mutationFn: async (data: { orderId: string, amount: number, method: string }) => {
      return api.post(`/orders/${data.orderId}/pay`, {
        amount: data.amount,
        method: data.method
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeOrders'] });
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      setSelectedSessionId(null);
    }
  });

  const generateBill = useMutation({
    mutationFn: async (data: { sessionId: string, discount: number, tip: number }) => {
      return api.post(`/sessions/${data.sessionId}/bill`, {
        discount: data.discount,
        tip: data.tip
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
    }
  });

  const processPayment = useMutation({
    mutationFn: async (data: { billId: string, amount: number, method: string }) => {
      return api.post(`/bills/${data.billId}/payments`, {
        amount: data.amount,
        method: data.method
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      setSelectedSessionId(null);
    }
  });

  // BUG 1: Separate close-table mutation (replaces ₹0 payment hack)
  const closeTable = useMutation({
    mutationFn: async (billId: string) => {
      return api.post(`/bills/${billId}/close-table`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      queryClient.invalidateQueries({ queryKey: ['activeOrders'] });
      setSelectedSessionId(null);
    }
  });

  const cancelSession = useMutation({
    mutationFn: async (sessionId: string) => {
      return api.delete(`/sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      queryClient.invalidateQueries({ queryKey: ['activeOrders'] });
      setSelectedSessionId(null);
    }
  });

  const directOrders = allActiveOrders.filter((o: any) => !o.sessionId && !['paid', 'voided', 'closed', 'completed'].includes(o.status));
  const selectedSession = activeSessions.find((s: any) => s.id === selectedSessionId);
  const selectedDirectOrder = directOrders.find((o: any) => o.id === selectedSessionId);
  const activeBill = selectedSession?.bills?.[0];

  const sessionTotal = selectedDirectOrder ? Number(selectedDirectOrder.total) : (activeBill ? Number(activeBill.total) : selectedSession?.orders?.reduce((sum: number, o: any) => sum + Number(o.total), 0) || 0);
  const sessionSubtotal = selectedDirectOrder ? Number(selectedDirectOrder.subtotal) : (activeBill ? Number(activeBill.subtotal) : selectedSession?.orders?.reduce((sum: number, o: any) => sum + Number(o.subtotal), 0) || 0);
  const sessionTax = selectedDirectOrder ? Number(selectedDirectOrder.taxTotal) : (activeBill ? Number(activeBill.taxTotal) : selectedSession?.orders?.reduce((sum: number, o: any) => sum + Number(o.taxTotal), 0) || 0);
  
  const totalPaid = activeBill?.payments?.filter((p:any) => p.status === 'completed').reduce((sum: number, p: any) => sum + Number(p.amount), 0) || 0;
  const remainingAmount = Math.max(0, sessionTotal - totalPaid);

  // BUG 14: Safe parsing of paymentAmount string to number — handles empty string and NaN
  const parsedPaymentAmount = (() => {
    const parsed = parseFloat(paymentAmount);
    return isNaN(parsed) || parsed < 0 ? 0 : Math.round(parsed * 100) / 100; // Round to 2 decimals
  })();

  const toggleItemSelection = (itemId: string, itemPrice: number, checked: boolean) => {
    const newSet = new Set(selectedItemsForPayment);
    if (checked) {
      newSet.add(itemId);
    } else {
      newSet.delete(itemId);
    }
    setSelectedItemsForPayment(newSet);
    
    if (newSet.size > 0) {
      let selectedTotal = 0;
      if (selectedSession) {
        selectedSession?.orders?.forEach((o: any) => {
          o.items?.forEach((i: any) => {
            if (newSet.has(i.id)) {
              selectedTotal += Number(i.totalPrice) * (1 + taxRate);
            }
          });
        });
      } else if (selectedDirectOrder) {
        selectedDirectOrder?.items?.forEach((i: any) => {
          if (newSet.has(i.id)) {
            selectedTotal += Number(i.totalPrice) * (1 + taxRate);
          }
        });
      }
      setPaymentAmount(Math.min(selectedTotal, remainingAmount).toFixed(2));
    } else {
      setPaymentAmount(remainingAmount.toFixed(2));
    }
  };

  useEffect(() => {
    if ((activeBill || selectedDirectOrder) && selectedSessionId) {
      setPaymentAmount(remainingAmount.toFixed(2));
    }
  }, [activeBill?.id, selectedDirectOrder?.id, selectedSessionId, remainingAmount]);

  // BUG 16: Memoize the cashfree onSuccess callback to prevent interval re-creation
  const onCashfreeSuccess = useCallback(() => {
    setIsCashfreeModalOpen(false);
    if (activeBill) {
      processPayment.mutate({ billId: activeBill.id, amount: parsedPaymentAmount, method: paymentMethod });
    } else if (selectedDirectOrder) {
      payDirectOrder.mutate({ orderId: selectedDirectOrder.id, amount: parsedPaymentAmount, method: paymentMethod });
    }
  }, [activeBill?.id, selectedDirectOrder?.id, parsedPaymentAmount, paymentMethod]);
  
  const filteredSessions = activeSessions.filter((s: any) => {
    const tableName = (s.table?.name || '').toLowerCase();
    return tableName.includes(searchQuery.toLowerCase());
  });

  return {
    formatCurrency,
    getCurrencySymbol,
    selectedSessionId,
    setSelectedSessionId,
    paymentMethod,
    setPaymentMethod,
    paymentAmount,
    setPaymentAmount,
    parsedPaymentAmount,
    searchQuery,
    setSearchQuery,
    discountPercent,
    setDiscountPercent,
    tipAmount,
    setTipAmount,
    selectedItemsForPayment,
    isTransferModalOpen,
    setIsTransferModalOpen,
    isCashfreeModalOpen,
    setIsCashfreeModalOpen,
    isPrintModalOpen,
    setIsPrintModalOpen,
    isLoading,
    payDirectOrder,
    generateBill,
    processPayment,
    closeTable,
    cancelSession,
    directOrders,
    selectedSession,
    selectedDirectOrder,
    activeBill,
    sessionTotal,
    sessionSubtotal,
    sessionTax,
    totalPaid,
    remainingAmount,
    toggleItemSelection,
    filteredSessions,
    allActiveOrders,
    onCashfreeSuccess
  };
};
