import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MenuItem, MenuCategory, menuService } from '@/services/menu.service';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { X, Loader2, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (item: MenuItem, isEdit?: boolean) => void;
  categories: MenuCategory[];
  editingItem?: MenuItem | null;
}

const MenuItemModal: React.FC<MenuItemModalProps> = ({ isOpen, onClose, onSuccess, categories, editingItem }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [costPrice, setCostPrice] = useState<number | ''>('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [type, setType] = useState<'veg' | 'non-veg' | 'egg' | 'vegan'>('veg');
  const [modifiers, setModifiers] = useState<{name: string, options: {name: string, price: number}[]}[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success) {
        setImageUrl(res.data.data.url);
      } else {
        setError(res.data?.message || 'Failed to upload image');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error uploading image');
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        setName(editingItem.name);
        setDescription(editingItem.description || '');
        setPrice(editingItem.price);
        setCostPrice((editingItem as any).costPrice || '');
        setImageUrl(editingItem.imageUrl || '');
        setCategoryId(editingItem.categoryId);
        setType(editingItem.metadata?.type || 'veg');
        setModifiers(editingItem.metadata?.modifiers || []);
      } else {
        setName('');
        setDescription('');
        setPrice('');
        setCostPrice('');
        setImageUrl('');
        setCategoryId('');
        setType('veg');
        setModifiers([]);
      }
      setError('');
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      setError('Please select a category');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      let savedItem;
      if (editingItem) {
        savedItem = await menuService.updateItem(editingItem.id, {
          name,
          description,
          price: Number(price),
          costPrice: costPrice ? Number(costPrice) : 0,
          categoryId,
          imageUrl,
          isAvailable: editingItem ? editingItem.isAvailable : true,
          metadata: { type, modifiers }
        });
        onSuccess(savedItem, !!editingItem);
      } else {
        savedItem = await menuService.createItem({
          name,
          description,
          price: Number(price),
          costPrice: costPrice ? Number(costPrice) : 0,
          categoryId,
          imageUrl,
          isAvailable: true,
          metadata: { type, modifiers }
        });
        onSuccess(savedItem, false);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save item');
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="bg-surface-card w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl shadow-xl overflow-hidden border border-border-default"
          >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-default shrink-0 bg-surface-card z-10">
          <h3 className="text-xl font-semibold text-content-primary">
            {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
          </h3>
          <button type="button" onClick={onClose} className="text-content-secondary hover:text-content-primary">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
          {error && <div className="p-3 text-sm text-red-500 bg-red-500/10 rounded-lg border border-red-500/20">{error}</div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-content-secondary mb-1">Item Name *</label>
              <input
                required
                type="text"
                className="ui-input ui-input-md"
                placeholder="e.g. Paneer Tikka"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-content-secondary mb-1">Category *</label>
              <select
                required
                className="ui-input ui-input-md bg-surface-input"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="" disabled>Select Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-content-secondary mb-1">Price (₹) *</label>
              <input
                required
                type="number"
                min="0"
                className="ui-input ui-input-md"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-content-secondary mb-1">Cost Price (COGS) (₹)</label>
              <input
                type="number"
                min="0"
                className="ui-input ui-input-md"
                placeholder="0.00"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value ? Number(e.target.value) : '')}
              />
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-content-secondary">Item Image</label>
                <div className="flex gap-2 bg-surface-elevated p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setImageMode('url');
                      setImageUrl('');
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${imageMode === 'url' ? 'bg-surface-card text-brand-primary shadow-sm' : 'text-content-secondary hover:text-content-primary'}`}
                  >
                    Image URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImageMode('upload');
                      setImageUrl('');
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${imageMode === 'upload' ? 'bg-surface-card text-brand-primary shadow-sm' : 'text-content-secondary hover:text-content-primary'}`}
                  >
                    Upload (Cloudinary)
                  </button>
                </div>
              </div>

              {imageMode === 'url' ? (
                <input
                  type="url"
                  className="ui-input ui-input-md"
                  placeholder="https://example.com/image.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="block w-full text-sm text-content-secondary file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-primary/10 file:text-brand-primary hover:file:bg-brand-primary/20 transition-all cursor-pointer"
                    />
                  </div>
                  {uploadingImage && <Loader2 className="w-5 h-5 text-brand-primary animate-spin shrink-0" />}
                </div>
              )}
              {imageUrl && (
                <div className="mt-3 relative w-16 h-16 rounded-lg overflow-hidden border border-border-default shadow-sm">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-content-secondary mb-2">Dietary Preference *</label>
              <div className="flex gap-4">
                {(['veg', 'non-veg', 'egg', 'vegan'] as const).map((t) => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="diet_type"
                      className="text-brand-primary focus:ring-brand-primary"
                      checked={type === t}
                      onChange={() => setType(t)}
                    />
                    <span className="text-sm text-content-primary capitalize">{t}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Modifiers Section */}
            <div className="md:col-span-2 mt-4 pt-4 border-t border-border-default">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-sm font-medium text-content-primary">Item Modifiers / Variants</h4>
                  <p className="text-xs text-content-secondary">E.g., Size (Regular, Large) or Add-ons.</p>
                </div>
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={() => setModifiers([...modifiers, { name: '', options: [{ name: '', price: 0 }] }])}
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Group
                </Button>
              </div>

              <div className="space-y-4">
                {modifiers.map((group, groupIdx) => (
                  <div key={groupIdx} className="bg-surface-bg p-4 rounded-xl border border-border-default space-y-3">
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Group Name (e.g., Size)"
                        value={group.name}
                        onChange={(e) => {
                          const newMods = [...modifiers];
                          newMods[groupIdx].name = e.target.value;
                          setModifiers(newMods);
                        }}
                        className="ui-input ui-input-md flex-1"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setModifiers(modifiers.filter((_, i) => i !== groupIdx))}
                        className="p-2 text-content-secondary hover:text-status-error transition-colors hover:bg-status-error-bg rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pl-4 space-y-2 border-l-2 border-brand-primary/20">
                      {group.options.map((option, optIdx) => (
                        <div key={optIdx} className="flex gap-3 items-center">
                          <input
                            type="text"
                            placeholder="Option (e.g., Half)"
                            value={option.name}
                            onChange={(e) => {
                              const newMods = [...modifiers];
                              newMods[groupIdx].options[optIdx].name = e.target.value;
                              setModifiers(newMods);
                            }}
                            className="ui-input ui-input-sm flex-1"
                            required
                          />
                          <div className="relative w-28">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted text-sm">₹</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={option.price}
                              onChange={(e) => {
                                const newMods = [...modifiers];
                                newMods[groupIdx].options[optIdx].price = Number(e.target.value);
                                setModifiers(newMods);
                              }}
                              className="ui-input ui-input-sm pl-7 w-full"
                              required
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const newMods = [...modifiers];
                              newMods[groupIdx].options = newMods[groupIdx].options.filter((_, i) => i !== optIdx);
                              setModifiers(newMods);
                            }}
                            className="p-1.5 text-content-secondary hover:text-status-error transition-colors rounded-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="ghost"
                        className="text-brand-primary hover:bg-brand-primary/10 text-xs px-2 h-7"
                        onClick={() => {
                          const newMods = [...modifiers];
                          newMods[groupIdx].options.push({ name: '', price: 0 });
                          setModifiers(newMods);
                        }}
                      >
                        <Plus className="w-3 h-3 mr-1" /> Add Option
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-content-secondary mb-1">Description</label>
              <textarea
                className="ui-input ui-input-md h-20 py-2 resize-none"
                placeholder="Ingredients, preparation style..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3 shrink-0 border-t border-border-default mt-4 pb-2">
              <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading || uploadingImage}>
                {loading ? 'Saving...' : 'Save Item'}
              </Button>
            </div>
          </form>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
};

export default MenuItemModal;
