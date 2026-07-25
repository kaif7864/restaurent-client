import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X } from 'lucide-react';

interface AddTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, capacity: number) => Promise<void>;
}

const AddTableModal: React.FC<AddTableModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('4');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      await onAdd(name.trim(), parseInt(capacity, 10) || 4);
      setName('');
      setCapacity('4');
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to add table');
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-card w-full max-w-sm rounded-2xl shadow-xl overflow-hidden border border-border-default animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border-default bg-surface-elevated">
          <h2 className="text-lg font-bold font-display text-content-primary">
            Add New Table
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-content-secondary hover:text-content-primary hover:bg-surface-bg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 text-sm text-status-error bg-status-error-bg border border-status-error/30 rounded-lg">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-content-primary">Table Name / Number</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., T-05"
              className="w-full px-3 py-2 bg-surface-input border border-border-default rounded-lg text-sm text-content-primary focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-content-primary">Capacity (Seats)</label>
            <input
              type="number"
              required
              min="1"
              max="20"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-full px-3 py-2 bg-surface-input border border-border-default rounded-lg text-sm text-content-primary focus:outline-none focus:border-brand-primary"
            />
          </div>
          
          <div className="pt-2">
            <button 
              type="submit"
              className="w-full py-2.5 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors font-medium shadow-sm"
            >
              Add Table
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default AddTableModal;
