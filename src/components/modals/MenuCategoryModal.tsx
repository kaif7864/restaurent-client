import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MenuCategory, menuService } from '@/services/menu.service';
import { Button } from '@/components/ui/Button';
import { X, Loader2 } from 'lucide-react';

interface MenuCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (category: MenuCategory, isEdit?: boolean) => void;
  editingCategory?: MenuCategory | null;
}

const MenuCategoryModal: React.FC<MenuCategoryModalProps> = ({ isOpen, onClose, onSuccess, editingCategory }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (editingCategory) {
        setName(editingCategory.name);
        setDescription(editingCategory.description || '');
        setSortOrder(editingCategory.sortOrder || 1);
      } else {
        setName('');
        setDescription('');
        setSortOrder(1);
      }
      setError('');
    }
  }, [isOpen, editingCategory]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      let savedCategory;
      if (editingCategory) {
        savedCategory = await menuService.updateCategory(editingCategory.id, {
          name,
          description,
          sortOrder,
        });
        onSuccess(savedCategory, true);
      } else {
        savedCategory = await menuService.createCategory({
          name,
          description,
          sortOrder,
        });
        onSuccess(savedCategory, false);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-surface-card w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-border-default">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-default">
          <h3 className="text-xl font-semibold text-content-primary">
            {editingCategory ? 'Edit Category' : 'Add Category'}
          </h3>
          <button onClick={onClose} className="text-content-secondary hover:text-content-primary">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="p-3 text-sm text-red-500 bg-red-500/10 rounded-lg border border-red-500/20">{error}</div>}
          
          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1">Category Name *</label>
            <input
              required
              type="text"
              className="ui-input ui-input-md"
              placeholder="e.g. Starters, Main Course"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1">Description (Optional)</label>
            <textarea
              className="ui-input ui-input-md h-24 py-2 resize-none"
              placeholder="A short description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-content-secondary mb-1">Display Order</label>
            <input
              type="number"
              className="ui-input ui-input-md"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              min={0}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !name}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Category'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default MenuCategoryModal;
