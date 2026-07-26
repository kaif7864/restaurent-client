import React, { useState, useEffect } from 'react';
import { menuService, MenuCategory, MenuItem } from '@/services/menu.service';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton, MenuManagementItemSkeleton } from '@/components/ui/Skeleton';
import { Plus, Edit2, Trash2, Search, Eye, EyeOff, ChevronUp, ChevronDown, Copy, Download, Upload } from 'lucide-react';
import MenuCategoryModal from '@/components/modals/MenuCategoryModal';
import MenuItemModal from '@/components/modals/MenuItemModal';
import { DietaryTag } from '@/components/ui/DietaryTag';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';

const MenuPage = () => {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const { user } = useAuthStore();
  const isOwner = user?.roles?.some(r => ['owner', 'manager'].includes(r));
  const [searchQuery, setSearchQuery] = useState('');

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      const updated = await menuService.updateItem(item.id, { isAvailable: !item.isAvailable });
      setItems(prev => prev.map(i => i.id === item.id ? updated : i));
    } catch (err) {
      console.error('Failed to toggle availability', err);
      alert('Failed to update availability');
    }
  };

  const handleMoveCategory = async (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === categories.length - 1)) return;
    
    const newCategories = [...categories];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap in state
    const temp = newCategories[index];
    newCategories[index] = newCategories[swapIndex];
    newCategories[swapIndex] = temp;
    
    // Update sortOrder
    newCategories[index].sortOrder = index;
    newCategories[swapIndex].sortOrder = swapIndex;
    
    setCategories(newCategories);
    
    try {
      await Promise.all([
        menuService.updateCategory(newCategories[index].id, { sortOrder: index }),
        menuService.updateCategory(newCategories[swapIndex].id, { sortOrder: swapIndex })
      ]);
    } catch (err) {
      console.error('Failed to update sort order', err);
      // Revert on error
      setCategories(categories);
      alert('Failed to reorder categories');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category? All its items will be removed.')) return;
    try {
      await menuService.deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
      setItems(prev => prev.filter(i => i.categoryId !== id));
    } catch (err) {
      console.error('Failed to delete category', err);
      alert('Failed to delete category');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await menuService.deleteItem(id);
      setItems(prev => prev.filter(i => i.id !== id));
    } catch (err) {
      console.error('Failed to delete item', err);
      alert('Failed to delete item');
    }
  };

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const [cats, itms] = await Promise.all([
          menuService.getCategories(),
          menuService.getItems(),
        ]);
        setCategories(cats);
        setItems(itms);
      } catch (error) {
        console.error('Failed to fetch menu', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const filteredCategories = categories.filter(category => {
    const matchesName = category.name.toLowerCase().includes(searchQuery.toLowerCase());
    const hasMatchingItems = items.some(
      item => item.categoryId === category.id && item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return matchesName || hasMatchingItems;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary">Menu Management</h1>
          <p className="text-content-secondary text-sm mt-1">Manage categories, items, and pricing.</p>
        </div>
        <div className="flex items-center gap-2 w-full xl:w-auto">
          <div className="relative w-44 sm:w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-content-muted" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="ui-input ui-input-sm pl-8 text-xs w-full py-1.5"
            />
          </div>
          <Button 
            onClick={() => {
              const csvRows = ['Category,Name,Price,Available,Type,Description'];
              categories.forEach(c => {
                const catItems = items.filter(i => i.categoryId === c.id);
                catItems.forEach(i => {
                  csvRows.push(`"${c.name}","${i.name}",${i.price},${i.isAvailable},"${i.metadata?.type || ''}","${i.description || ''}"`);
                });
              });
              const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `menu_items_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
            }}
            variant="secondary" 
            className="whitespace-nowrap px-2.5 py-1.5 text-xs h-9"
            title="Export Menu as CSV"
          >
            <Download className="w-3.5 h-3.5 mr-1" />
            Export
          </Button>

          <label className="ui-button ui-button-sm bg-surface-elevated hover:bg-surface-bg border border-border-default text-content-primary text-xs font-medium whitespace-nowrap cursor-pointer flex items-center px-2.5 py-1.5 h-9 rounded-lg shadow-sm">
            <Upload className="w-3.5 h-3.5 mr-1" />
            Import CSV
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async (evt) => {
                  const text = evt.target?.result as string;
                  const lines = text.split('\n').slice(1);
                  let importedCount = 0;
                  for (const line of lines) {
                    const parts = line.split(',').map(p => p.replace(/^"|"$/g, '').trim());
                    if (parts.length >= 3 && parts[1]) {
                      const [catName, itemName, priceStr, isAvailStr, typeStr, descStr] = parts;
                      let cat = categories.find(c => c.name.toLowerCase() === catName.toLowerCase());
                      if (!cat && catName) {
                        cat = await menuService.createCategory({ name: catName, sortOrder: categories.length });
                        setCategories(prev => [...prev, cat!]);
                      }
                      if (cat) {
                        const newItem = await menuService.createItem({
                          categoryId: cat.id,
                          name: itemName,
                          price: parseFloat(priceStr) || 0,
                          isAvailable: isAvailStr !== 'false',
                          description: descStr || '',
                          metadata: { type: (typeStr || 'veg') as any }
                        });
                        setItems(prev => [...prev, newItem]);
                        importedCount++;
                      }
                    }
                  }
                  alert(`Successfully imported ${importedCount} menu items!`);
                };
                reader.readAsText(file);
              }}
            />
          </label>
          <Button onClick={() => {
            setEditingCategory(null);
            setIsCategoryModalOpen(true);
          }} variant="secondary" className="whitespace-nowrap px-2.5 py-1.5 text-xs h-9">
            <Plus className="w-3.5 h-3.5 mr-1" /> Category
          </Button>
          <Button onClick={() => {
            setEditingItem(null);
            setIsItemModalOpen(true);
          }} className="bg-brand-primary hover:bg-brand-secondary text-white whitespace-nowrap px-2.5 py-1.5 text-xs h-9">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-8">
          {[1, 2].map((catIndex) => (
            <div key={catIndex} className="space-y-4">
              <Skeleton className="h-8 w-48 mb-4" />
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3].map((itemIndex) => (
                  <MenuManagementItemSkeleton key={itemIndex} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <AnimatePresence>
            {filteredCategories.map((category, index) => (
              <motion.div 
                key={category.id} 
                className="space-y-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "50px" }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
              <div className="flex items-center gap-2 border-b border-border-default pb-2">
                <h2 className="text-xl font-semibold text-content-primary">{category.name}</h2>
                <span className="text-sm bg-surface-elevated text-content-secondary px-2 py-0.5 rounded-full">
                  {items.filter((i) => i.categoryId === category.id).length} items
                </span>
                <div className="flex-1"></div>
                <div className="flex bg-surface-elevated rounded-lg border border-border-default overflow-hidden mr-2">
                  <button 
                    disabled={index === 0}
                    onClick={() => handleMoveCategory(index, 'up')}
                    className="p-1 hover:bg-brand-primary/10 hover:text-brand-primary disabled:opacity-30 disabled:hover:bg-transparent transition-colors border-r border-border-default"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button 
                    disabled={index === categories.length - 1}
                    onClick={() => handleMoveCategory(index, 'down')}
                    className="p-1 hover:bg-brand-primary/10 hover:text-brand-primary disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setEditingCategory(category);
                    setIsCategoryModalOpen(true);
                  }}
                  className="text-content-secondary hover:text-brand-primary p-1"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                {isOwner && (
                  <button
                    onClick={() => handleDeleteCategory(category.id)}
                    className="text-content-secondary hover:text-status-error p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                <AnimatePresence>
                  {items
                    .filter((item) => item.categoryId === category.id && item.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((item, itemIdx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: false, margin: "50px" }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2, delay: (itemIdx % 6) * 0.05 }}
                      >
                        <Card className={`flex gap-4 p-4 hover:border-brand-primary/50 transition-colors h-full ${!item.isAvailable ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                          <div className="w-20 h-20 bg-surface-elevated rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-content-muted text-xs">No Image</span>
                        )}
                      </div>
                      
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h3 className="font-medium text-content-primary leading-tight">{item.name}</h3>
                            <div className="flex gap-1 ml-2">
                              <DietaryTag type={item.metadata?.type} size="sm" />
                            </div>
                          </div>
                          {item.description && (
                            <p className="text-xs text-content-secondary mt-1 line-clamp-2">{item.description}</p>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between mt-3">
                          <span className="font-semibold text-brand-primary">₹{item.price}</span>
                          <div className="flex gap-1 sm:gap-2">
                            <button
                              onClick={() => handleToggleAvailability(item)}
                              className={`p-1.5 rounded-lg transition-colors ${item.isAvailable ? 'text-status-success hover:bg-status-success-bg' : 'text-content-muted hover:bg-surface-elevated'}`}
                              title={item.isAvailable ? 'Mark Out of Stock' : 'Mark Available'}
                            >
                              {item.isAvailable ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                             <button
                              onClick={() => {
                                setEditingItem({
                                  ...item,
                                  id: '',
                                  name: `${item.name} (Copy)`
                                });
                                setIsItemModalOpen(true);
                              }}
                              className="text-content-secondary hover:text-brand-primary transition-colors p-1.5 hover:bg-brand-primary/10 rounded-lg"
                              title="Duplicate Item"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingItem(item);
                                setIsItemModalOpen(true);
                              }}
                              className="text-content-secondary hover:text-brand-primary transition-colors p-1.5 hover:bg-brand-primary/10 rounded-lg"
                              title="Edit Item"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            {isOwner && (
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="text-content-secondary hover:text-status-error transition-colors p-1.5 hover:bg-status-error-bg rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modals */}
      <MenuCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        editingCategory={editingCategory}
        onSuccess={(savedCategory, isEdit) => {
          if (isEdit) {
            setCategories(prev => prev.map(c => c.id === savedCategory.id ? savedCategory : c));
          } else {
            setCategories(prev => [...prev, savedCategory]);
          }
          setIsCategoryModalOpen(false);
        }}
      />

      <MenuItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        categories={categories}
        editingItem={editingItem}
        onSuccess={(savedItem, isEdit) => {
          if (isEdit) {
            setItems(prev => prev.map(i => i.id === savedItem.id ? savedItem : i));
          } else {
            setItems(prev => [...prev, savedItem]);
          }
          setIsItemModalOpen(false);
        }}
      />
    </div>
  );
};

export default MenuPage;
