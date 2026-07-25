import React from 'react';
import { OrderSkeleton } from '@/components/ui/Skeleton';
import { ChefHat, GlassWater, ClipboardCheck } from 'lucide-react';
import RecipeModal from '@/components/modals/RecipeModal';
import { useKDS } from './hooks/useKDS';
import { KDSOrderCard } from './components/KDSOrderCard';

const KDSPage = () => {
  const {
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
  } = useKDS();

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
            {activeOrders.map((order, idx) => (
              <KDSOrderCard 
                key={order.id}
                order={order}
                idx={idx}
                selectedIndex={selectedIndex}
                isExpanded={!!(expandedOrders[order.id] || idx === selectedIndex)}
                isExpo={!!isExpo}
                canPrepItems={!!canPrepItems}
                updating={updating}
                toggleOrder={toggleOrder}
                setSelectedIndex={setSelectedIndex}
                updateOrderStatus={updateOrderStatus}
                updateItemStatus={updateItemStatus}
                setSelectedRecipeItem={setSelectedRecipeItem}
              />
            ))}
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
