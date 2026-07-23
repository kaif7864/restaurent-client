import React, { useEffect, useState, useMemo } from 'react';
import { menuService, MenuCategory, MenuItem } from '@/services/menu.service';
import { usePOSStore } from '@/stores/posStore';
import POSCart from './POSCart';
import { POSItemSkeleton } from '@/components/ui/Skeleton';
import ModifierModal from '@/components/modals/ModifierModal';
import { Search } from 'lucide-react';
import { DietaryTag } from '@/components/ui/DietaryTag';
import { useAuthStore } from '@/stores/authStore';
import { motion, AnimatePresence } from 'framer-motion';

const POSPage = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [modifierModalItem, setModifierModalItem] = useState<MenuItem | null>(null);
  
  const addItem = usePOSStore(state => state.addItem);
  const cart = usePOSStore(state => state.cart);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const [cats, itms] = await Promise.all([
          menuService.getCategories(),
          menuService.getItems()
        ]);
        // Sort categories by sortOrder
        setCategories(cats.sort((a, b) => a.sortOrder - b.sortOrder));
        setItems(itms);
      } catch (error) {
        console.error('Failed to load menu for POS', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const filteredItems = useMemo(() => {
    let result = items;
    if (activeCategory !== 'all') {
      result = result.filter(i => i.categoryId === activeCategory);
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(s));
    }
    return result;
  }, [items, activeCategory, search]);

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-6 bg-surface-bg overflow-hidden">
      
      {/* Left side: Menu Items Grid */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header/Filters */}
        <div className="bg-surface-card border-b border-border-default p-4 shrink-0 shadow-sm z-10">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-surface-input border border-border-strong rounded-xl text-sm text-content-primary focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-all"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setActiveCategory('all')}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === 'all' 
                ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/20' 
                : 'bg-surface-input text-content-secondary hover:bg-surface-hover hover:text-content-primary'
              }`}
            >
              All Menu
            </button>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === c.id 
                  ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/20' 
                  : 'bg-surface-input text-content-secondary hover:bg-surface-hover hover:text-content-primary'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-surface-bg">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <POSItemSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 pb-12">
              <AnimatePresence>
                {filteredItems.map((item, idx) => {
                  const cartQty = cart.filter(c => c.menuItem.id === item.id).reduce((sum, c) => sum + c.quantity, 0);
                  
                  return (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: false, margin: "50px" }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, delay: (idx % 10) * 0.03 }}
                    key={item.id} 
                    onClick={() => {
                      if (!item.isAvailable) return;
                      if (item.metadata?.modifiers && item.metadata.modifiers.length > 0) {
                        setModifierModalItem(item);
                      } else {
                        addItem(item);
                      }
                    }}
                    className={`bg-surface-card rounded-2xl overflow-hidden shadow-sm border border-border-default hover:shadow-md transition-all duration-300 group flex flex-col h-full ${!item.isAvailable ? 'opacity-60 grayscale-[0.5] cursor-not-allowed' : 'cursor-pointer hover:border-brand-primary'}`}
                  >
                  <div className="relative h-36 w-full bg-surface-input">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-content-muted text-sm">
                        No Image
                      </div>
                    )}
                    
                    {/* Dietary Indicator */}
                    {item.metadata?.type && (
                      <DietaryTag 
                        type={item.metadata.type} 
                        size="md" 
                        className="absolute top-2 left-2" 
                      />
                    )}

                    {/* Quantity Badge */}
                    {cartQty > 0 && (
                      <div className="absolute top-2 right-2 bg-brand-primary text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                        {cartQty}x in cart
                      </div>
                    )}
                    
                    {/* Out of Stock Overlay */}
                    {!item.isAvailable && (
                      <div className="absolute inset-0 bg-surface-bg/60 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="bg-surface-card text-content-primary font-bold px-3 py-1 rounded-lg border border-border-default shadow-sm text-sm">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-3 flex flex-col flex-1">
                    <h3 className="font-semibold text-content-primary text-sm line-clamp-2 mb-2 leading-tight group-hover:text-brand-primary transition-colors">
                      {item.name}
                    </h3>
                    <div className="mt-auto flex justify-between items-center">
                      <span className="font-bold text-content-primary">₹{item.price}</span>
                      <button 
                        disabled={!item.isAvailable}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                          item.isAvailable 
                            ? 'bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white' 
                            : 'bg-surface-input text-content-muted'
                        }`}
                      >
                        Add <span className="text-sm leading-none">+</span>
                      </button>
                    </div>
                  </div>
                  </motion.div>
                )})}
              </AnimatePresence>
              
              {filteredItems.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-content-muted">
                  <p className="text-lg font-medium text-content-primary mb-1">No items found</p>
                  <p className="text-sm">Try adjusting your search or category filter.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right side: Cart */}
      <div className="w-80 lg:w-[400px] shrink-0 z-20 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]">
        <POSCart />
      </div>

      <ModifierModal 
        isOpen={!!modifierModalItem} 
        onClose={() => setModifierModalItem(null)} 
        item={modifierModalItem} 
        onConfirm={(modifiers) => {
          if (modifierModalItem) {
            addItem(modifierModalItem, modifiers);
          }
        }} 
      />

    </div>
  );
};

export default POSPage;
