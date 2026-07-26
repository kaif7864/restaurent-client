import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

export interface OrderItem {
  id: string;
  itemId: string;
  quantity: number;
  notes?: string;
  status: 'sent' | 'preparing' | 'ready' | 'ready_to_serve' | 'served';
  item: {
    name: string;
    metadata?: any;
  };
}

export interface Order {
  id: string;
  orderType: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  table?: {
    name: string;
  };
}

export const useKDS = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [selectedRecipeItem, setSelectedRecipeItem] = useState<any>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const user = useAuthStore(state => state.user);
  
  const isBar = user?.roles?.includes('bartender');
  const isExpo = user?.roles?.includes('expo');
  const isCook = user?.roles?.includes('cook') || user?.roles?.includes('kitchen');
  const canPrepItems = isCook || isBar || user?.roles?.some(r => ['owner', 'manager'].includes(r));

  const fetchOrders = async () => {
    try {
      let typeParam = 'all';
      if (user?.roles?.includes('cook') || user?.roles?.includes('kitchen')) typeParam = 'food';
      else if (user?.roles?.includes('bartender')) typeParam = 'drink';

      const res = await api.get(`/orders?type=${typeParam}`);
      setOrders(res.data.data);
    } catch (error) {
      console.error('Failed to fetch KDS orders', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const activeOrders = orders.filter(order => 
    order.items.some(item => ['sent', 'preparing', 'ready'].includes(item.status))
  );

  const updateItemStatus = async (orderId: string, itemId: string, newStatus: string) => {
    setUpdating(itemId);
    try {
      await api.patch(`/orders/items/${itemId}/status`, { status: newStatus });
      setOrders(prev => prev.map(order => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          items: order.items.map(item => item.id === itemId ? { ...item, status: newStatus as any } : item)
        };
      }));
    } catch (error) {
      console.error('Failed to update status', error);
      alert('Failed to update item status');
    } finally {
      setUpdating(null);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(prev => prev.filter(order => order.id !== orderId));
    } catch (error) {
      console.error('Failed to update order status', error);
      alert('Failed to update order status');
    }
  };

  const toggleOrder = (orderId: string) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedRecipeItem || (e.target as HTMLElement).tagName === 'INPUT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, activeOrders.length));
      } else if (e.code === 'Enter') {
        e.preventDefault();
        if (activeOrders.length > 0) {
          const order = activeOrders[selectedIndex];
          if (!order) return;
          const relevantItems = order.items.filter(i => ['sent', 'preparing', 'ready'].includes(i.status));
          
          if (user?.roles?.includes('expo')) {
            const isAllReady = relevantItems.length > 0 && relevantItems.every(i => i.status === 'ready');
            if (isAllReady) {
              updateOrderStatus(order.id, 'ready_to_serve');
            }
          } else {
            const itemToBump = relevantItems.find(i => i.status === 'sent') || relevantItems.find(i => i.status === 'preparing');
            if (itemToBump) {
              const nextStatus = itemToBump.status === 'sent' ? 'preparing' : 'ready';
              updateItemStatus(order.id, itemToBump.id, nextStatus);
            }
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeOrders, selectedIndex, selectedRecipeItem, user?.roles]);

  return {
    orders,
    loading,
    updating,
    expandedOrders,
    selectedRecipeItem,
    setSelectedRecipeItem,
    selectedIndex,
    setSelectedIndex,
    activeOrders,
    updateItemStatus,
    updateOrderStatus,
    toggleOrder,
    isBar,
    isExpo,
    isCook,
    canPrepItems
  };
};
