import React, { useState } from 'react';
import { Package, AlertTriangle, Plus, Edit2, Trash2, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';

const KitchenInventoryPage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const canEdit = user?.roles?.some(r => ['owner', 'cook', 'kitchen', 'bartender'].includes(r));
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const { data: inventory = [], isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: async () => {
      const res = await api.get('/inventory');
      return res.data.data;
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (editingItem?.id) return api.patch(`/inventory/${editingItem.id}`, data);
      return api.post('/inventory', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success(editingItem?.id ? 'Stock updated' : 'Item added');
      setIsModalOpen(false);
      setEditingItem(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/inventory/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast.success('Item deleted');
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      name: editingItem.name,
      category: editingItem.category,
      unit: editingItem.unit,
      stock: Number(editingItem.stock),
      minStock: Number(editingItem.minStock)
    });
  };

  const lowStock = inventory.filter((i: any) => i.status === 'low' || i.status === 'out');

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Package className="w-6 h-6 text-brand-primary" />
            </div>
            Kitchen Inventory
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">
            Current ingredient stock levels
          </p>
        </div>
        {canEdit && (
          <button 
            onClick={() => { setEditingItem({ name: '', category: 'Produce', unit: 'kg', stock: 0, minStock: 5 }); setIsModalOpen(true); }}
            className="ui-button ui-button-md bg-brand-primary text-white"
          >
            <Plus className="w-5 h-5 mr-1" /> Add Item
          </button>
        )}
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="flex items-start gap-3 bg-status-warning-bg border border-status-warning/20 rounded-xl px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-status-warning shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-status-warning">Low Stock Alert</p>
            <p className="text-sm text-content-secondary mt-0.5">
              {lowStock.map((i: any) => i.name).join(', ')} — are running below minimum levels. Notify the manager.
            </p>
          </div>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-surface-card p-3 rounded-xl border border-border-default shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search inventory items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ui-input pl-9 h-9 text-sm w-full"
          />
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-content-secondary uppercase">Category:</span>
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-surface-elevated text-xs font-bold text-content-primary border border-border-default rounded-lg px-3 py-1.5 outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {Array.from(new Set(inventory.map((i: any) => i.category))).map((cat: any) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading && [1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="bg-surface-card p-4 rounded-xl border border-border-default space-y-3 animate-pulse">
            <div className="flex justify-between items-center">
              <div className="h-5 bg-surface-input rounded w-1/2" />
              <div className="h-4 bg-surface-input rounded w-1/4" />
            </div>
            <div className="h-2 bg-surface-input rounded-full w-full" />
            <div className="flex justify-between items-center pt-2">
              <div className="h-4 bg-surface-input rounded w-1/3" />
              <div className="h-8 bg-surface-input rounded-lg w-20" />
            </div>
          </div>
        ))}
        {inventory.length === 0 && !isLoading && <div className="p-8 text-center text-content-muted col-span-full">No items found. Add one above.</div>}
        {inventory
          .filter((item: any) => {
            if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
            if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
            return true;
          })
          .map((item: any) => {
          const isLow = item.stock < item.minStock;
          const pct = Math.min((item.stock / item.minStock) * 100, 100);
          return (
            <Card key={item.id} className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-content-primary">{item.name}</p>
                  <p className="text-xs text-content-muted mt-0.5">{item.category}</p>
                </div>
                {isLow && (
                  <span className="text-xs font-bold px-2 py-1 rounded-lg bg-status-warning-bg text-status-warning border border-status-warning/20">
                    Low Stock
                  </span>
                )}
              </div>

              {/* Stock bar */}
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span className={isLow ? 'text-status-warning' : 'text-status-success'}>
                    {item.stock} {item.unit}
                  </span>
                  <span className="text-content-muted">Min: {item.minStock} {item.unit}</span>
                </div>
                <div className="w-full h-2 bg-surface-elevated rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isLow ? 'bg-status-warning' : 'bg-status-success'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              {canEdit && (
                <div className="flex gap-2 mt-2">
                  <button 
                    onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                    className="flex-1 ui-button bg-surface-elevated text-content-secondary hover:text-brand-primary border border-border-default"
                  >
                    <Edit2 className="w-4 h-4 mr-2" /> Update Stock
                  </button>
                  <button 
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this item?')) {
                        deleteMutation.mutate(item.id);
                      }
                    }}
                    className="w-[42px] h-[42px] flex items-center justify-center shrink-0 rounded-lg bg-status-error-bg text-status-error border border-status-error/20 hover:bg-status-error hover:text-white transition-colors"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingItem(null); }} title={editingItem?.id ? "Update Stock" : "Add Inventory Item"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-sm font-semibold mb-1 block">Item Name</label>
            <input type="text" className="ui-input w-full" value={editingItem?.name || ''} onChange={e => setEditingItem((prev: any) => ({ ...prev, name: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold mb-1 block">Category</label>
              <input type="text" className="ui-input w-full" value={editingItem?.category || ''} onChange={e => setEditingItem((prev: any) => ({ ...prev, category: e.target.value }))} required />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Unit (kg, L, etc)</label>
              <input type="text" className="ui-input w-full" value={editingItem?.unit || ''} onChange={e => setEditingItem((prev: any) => ({ ...prev, unit: e.target.value }))} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold mb-1 block">Current Stock</label>
              <input type="number" step="0.01" className="ui-input w-full" value={editingItem?.stock || 0} onChange={e => setEditingItem((prev: any) => ({ ...prev, stock: e.target.value }))} required />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Min Stock Alert</label>
              <input type="number" step="0.01" className="ui-input w-full" value={editingItem?.minStock || 0} onChange={e => setEditingItem((prev: any) => ({ ...prev, minStock: e.target.value }))} required />
            </div>
          </div>
          <button type="submit" className="ui-button ui-button-md bg-brand-primary text-white w-full">Save Item</button>
        </form>
      </Modal>
    </div>
  );
};

export default KitchenInventoryPage;
