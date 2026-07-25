import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { OrderSkeleton } from '@/components/ui/Skeleton';
import { ChefHat, Clock, CheckCircle2, PlayCircle, ChevronDown, ChevronUp, ShoppingBag, GlassWater, ClipboardCheck, BookOpen } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import RecipeModal from '@/components/modals/RecipeModal';

interface OrderItem {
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

interface Order {
  id: string;
  orderType: string;
  status: string;
  createdAt: string;
  items: OrderItem[];
  table?: {
    name: string;
  };
}

const KDSPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'food' | 'drink'>('food');
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [selectedRecipeItem, setSelectedRecipeItem] = useState<any>(null);

  const user = useAuthStore(state => state.user);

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

  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  const activeOrders = orders.filter(order => 
    order.items.some(item => ['sent', 'preparing', 'ready'].includes(item.status))
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if modal is open or typing in an input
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
            // For cook/bartender, find first sent/preparing and bump it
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


  const isBar = user?.roles?.includes('bartender');
  const isExpo = user?.roles?.includes('expo');
  const isCook = user?.roles?.includes('cook') || user?.roles?.includes('kitchen');
  
  // If user has prep roles or managerial roles, they can prep items. 
  // Being an expo shouldn't strictly block prep if they ALSO have a cook role.
  const canPrepItems = isCook || isBar || user?.roles?.some(r => ['owner', 'manager'].includes(r));
  
  const title = isBar ? 'Bar Display System' : isExpo && !isCook ? 'Expediter Screen' : 'Kitchen Display System';
  const Icon = isBar ? GlassWater : isExpo && !isCook ? ClipboardCheck : ChefHat;

  return (
    <div className="p-6 max-w-[1200px] mx-auto h-[calc(100vh-3.5rem)] flex flex-col bg-surface-bg">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold font-display flex items-center gap-3 text-content-primary">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Icon className="w-8 h-8 text-brand-primary" />
            </div>
            {title}
          </h1>
          <p className="text-content-secondary mt-2 text-sm font-medium">Real-time order tracking and preparation</p>
        </div>
        <div className="flex gap-4 bg-surface-card px-4 py-2 rounded-xl shadow-sm border border-border-default">
          <div className="flex items-center gap-2 text-sm font-semibold text-content-secondary">
            <div className="w-2.5 h-2.5 rounded-full bg-status-warning"></div> New
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-content-secondary">
            <div className="w-2.5 h-2.5 rounded-full bg-status-info"></div> Preparing
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-content-secondary">
            <div className="w-2.5 h-2.5 rounded-full bg-status-success"></div> Ready
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col gap-4 py-4 pr-2">
          {[1, 2, 3, 4, 5].map(i => <OrderSkeleton key={i} />)}
        </div>
      ) : activeOrders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-content-muted">
          <div className="w-32 h-32 rounded-full bg-surface-card flex items-center justify-center mb-6 shadow-inner border border-border-default">
            <Icon className="w-16 h-16 opacity-20" />
          </div>
          <h2 className="text-2xl font-bold text-content-primary">{isBar ? 'Bar is Clear' : isExpo ? 'No Orders to Expedite' : 'Kitchen is Clear'}</h2>
          <p className="text-content-secondary mt-2">Waiting for new orders from the POS system.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto pb-12 pr-2 custom-scrollbar">
          <div className="flex flex-col gap-4">
            {activeOrders.map((order, idx) => {
              const timeElapsed = Math.floor((new Date().getTime() - new Date(order.createdAt).getTime()) / 60000);
              const isCritical = timeElapsed > 15;
              const isExpanded = expandedOrders[order.id] || idx === selectedIndex;
              const isSelected = idx === selectedIndex;
              const relevantItems = order.items.filter(i => ['sent', 'preparing', 'ready'].includes(i.status));
              const totalQuantity = relevantItems.reduce((acc, curr) => acc + curr.quantity, 0);
              const orderTypeLabel = order.table ? `Table ${order.table.name}` : order.orderType.replace('_', ' ').toUpperCase();

              const isAllReady = relevantItems.length > 0 && relevantItems.every(i => i.status === 'ready');

              return (
                <Card 
                  key={order.id} 
                  noPadding 
                  className={`shrink-0 flex flex-col border-l-[6px] shadow-sm transition-all duration-200 bg-surface-card cursor-pointer hover:shadow-md ${isCritical ? 'border-l-status-error' : 'border-l-brand-primary'} ${isSelected ? 'ring-2 ring-brand-primary' : ''}`}
                  onClick={() => { toggleOrder(order.id); setSelectedIndex(idx); }}
                >
                  {/* Compact Header (Always Visible) */}
                  <div className="p-4 flex justify-between items-center bg-surface-elevated">
                    <div className="flex items-center gap-6">
                      <div className="min-w-[120px]">
                        <h3 className="font-bold text-lg text-content-primary tracking-tight">
                          {orderTypeLabel}
                        </h3>
                        <p className="text-xs font-semibold text-content-muted uppercase tracking-wider mt-0.5">
                          Order #{order.id.slice(0, 6)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 bg-surface-bg px-3 py-1.5 rounded-lg border border-border-default text-content-primary text-sm font-semibold">
                        <ShoppingBag className="w-4 h-4 text-brand-primary" />
                        {totalQuantity} Items
                      </div>
                      
                      <div className="hidden sm:flex items-center gap-3">
                        {/* Quick preview of statuses */}
                        {relevantItems.some(i => i.status === 'sent') && (
                          <span className="w-2.5 h-2.5 rounded-full bg-status-warning" title="Has sent items"></span>
                        )}
                        {relevantItems.some(i => i.status === 'preparing') && (
                          <span className="w-2.5 h-2.5 rounded-full bg-status-info" title="Has preparing items"></span>
                        )}
                        {relevantItems.some(i => i.status === 'ready') && (
                          <span className="w-2.5 h-2.5 rounded-full bg-status-success" title="Has ready items"></span>
                        )}
                        {isExpo && isAllReady && (
                          <button
                            onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'ready_to_serve'); }}
                            className="bg-brand-primary text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-md active:scale-95 transition-all flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Expedite
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm border ${
                        isCritical 
                          ? 'bg-status-error-bg text-status-error border-status-error/20 animate-pulse' 
                          : 'bg-surface-bg text-content-primary border-border-default'
                      }`}>
                        <Clock className="w-4 h-4" />
                        {timeElapsed} min
                      </div>
                      <div className="text-content-muted bg-surface-bg p-1.5 rounded-full border border-border-default">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Items (Visible when expanded) */}
                  {isExpanded && (
                    <div 
                      className="border-t border-border-default bg-surface-bg/30 p-4"
                      onClick={(e) => e.stopPropagation()} // Prevent toggling when clicking inside
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {relevantItems.map(item => (
                          <div key={item.id} className="p-4 rounded-xl border border-border-default bg-surface-card shadow-sm group hover:border-brand-primary/30 transition-colors flex flex-col justify-between">
                            <div className="flex items-start gap-4">
                              <div className={`font-bold text-lg min-w-[2.5rem] h-[2.5rem] flex items-center justify-center rounded-lg shadow-sm border ${
                                item.status === 'sent' ? 'bg-status-warning-bg text-status-warning border-status-warning/20' : 
                                item.status === 'preparing' ? 'bg-status-info-bg text-status-info border-status-info/20' : 
                                'bg-status-success-bg text-status-success border-status-success/20'
                              }`}>
                                {item.quantity}x
                              </div>
                              
                              <div className="flex-1 pt-0.5">
                                <div className="flex items-center gap-2">
                                  <p className={`font-semibold text-base ${item.status === 'ready' ? 'text-content-muted line-through' : 'text-content-primary'}`}>
                                    {item.item.name}
                                  </p>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); setSelectedRecipeItem(item); }}
                                    className="p-1 text-content-muted hover:text-brand-primary transition-colors bg-surface-elevated rounded border border-border-default hover:border-brand-primary/50"
                                    title="View Recipe"
                                  >
                                    <BookOpen className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                {item.notes && item.status !== 'ready' && (
                                  <p className="text-sm text-status-error font-medium mt-1.5 bg-status-error-bg inline-block px-2.5 py-1 rounded-md border border-status-error/10">
                                    📝 {item.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-2 mt-4 pt-4 border-t border-border-default">
                              {item.status === 'sent' && canPrepItems && (
                                <button 
                                  onClick={() => updateItemStatus(order.id, item.id, 'preparing')}
                                  disabled={updating === item.id}
                                  className="flex-1 flex items-center justify-center gap-2 bg-surface-elevated border border-border-strong hover:bg-status-info hover:text-white hover:border-status-info text-content-primary rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-95 py-2"
                                >
                                  <PlayCircle className="w-4 h-4" /> Start Prep
                                </button>
                              )}
                              {item.status === 'preparing' && canPrepItems && (
                                <button 
                                  onClick={() => updateItemStatus(order.id, item.id, 'ready')}
                                  disabled={updating === item.id}
                                  className="flex-1 flex items-center justify-center gap-2 bg-brand-primary hover:brightness-110 text-white rounded-lg text-sm font-semibold transition-all shadow-md active:scale-95 py-2"
                                >
                                  <CheckCircle2 className="w-4 h-4" /> Mark Ready
                                </button>
                              )}
                              {item.status === 'ready' && canPrepItems && (
                                <div className="flex-1 flex items-center justify-center gap-2 bg-status-success-bg text-status-success rounded-lg text-sm font-bold border border-status-success/20 py-2">
                                  <CheckCircle2 className="w-4 h-4" /> Ready for Expo
                                </div>
                              )}
                              {isExpo && (
                                <div className="flex-1 flex items-center justify-center gap-2 py-2">
                                  <span className={`text-sm font-bold ${item.status === 'ready' ? 'text-status-success' : 'text-status-warning'}`}>
                                    {item.status === 'ready' ? 'Ready at Station' : 'Not Ready'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
      <RecipeModal 
        isOpen={!!selectedRecipeItem} 
        onClose={() => setSelectedRecipeItem(null)} 
        item={selectedRecipeItem} 
      />
    </div>
  );
};

export default KDSPage;
