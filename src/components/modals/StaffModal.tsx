import React, { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import { User as UserIcon, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';

interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
  isActive: boolean;
}

interface StaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: Partial<User> | null;
}

const ROLES = ['owner', 'manager', 'host', 'waiter', 'bartender', 'cook', 'expo', 'busser', 'cashier', 'delivery', 'inventory_manager', 'accountant', 'floor_manager'];

const StaffModal: React.FC<StaffModalProps> = ({ isOpen, onClose, editingUser: initialEditingUser }) => {
  const queryClient = useQueryClient();
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isOpen) {
      setEditingUser(initialEditingUser);
      setPassword('');
    }
  }, [isOpen, initialEditingUser]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (editingUser?.id) return api.put(`/staff/${editingUser.id}`, data);
      return api.post('/staff', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success(editingUser?.id ? 'Staff updated' : 'Staff added');
      onClose();
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser?.name || !editingUser?.email || !editingUser?.roles?.length) {
      return toast.error('Fill required fields and select at least one role');
    }
    saveMutation.mutate({
      name: editingUser.name,
      email: editingUser.email,
      roles: editingUser.roles,
      isActive: editingUser.isActive ?? true,
      ...(password ? { password } : {})
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingUser?.id ? "Edit Staff" : "Add Staff"}>
      <form onSubmit={handleSave} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-content-primary">Full Name</label>
          <div className="relative">
            <UserIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
            <input 
              type="text" 
              className="ui-input ui-input-md w-full pl-10" 
              placeholder="e.g. John Doe" 
              value={editingUser?.name || ''} 
              onChange={e => setEditingUser(prev => prev ? { ...prev, name: e.target.value } : { name: e.target.value })} 
              required 
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-content-primary">Email Address</label>
          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
            <input 
              type="email" 
              className="ui-input ui-input-md w-full pl-10" 
              placeholder="e.g. john@savory.app" 
              value={editingUser?.email || ''} 
              onChange={e => setEditingUser(prev => prev ? { ...prev, email: e.target.value } : { email: e.target.value })} 
              required 
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-content-primary flex justify-between items-center">
            Password {editingUser?.id && <span className="text-xs text-content-muted font-normal">(Leave blank to keep current)</span>}
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
            <input 
              type="password" 
              className="ui-input ui-input-md w-full pl-10" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required={!editingUser?.id} 
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold mb-3 block text-content-primary">Roles</label>
          <div className="flex flex-wrap gap-2">
            {ROLES.map(r => {
              const isSelected = editingUser?.roles?.includes(r) || false;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    const current = editingUser?.roles || [];
                    const next = isSelected 
                      ? current.filter(cr => cr !== r)
                      : [...current, r];
                    setEditingUser(prev => prev ? { ...prev, roles: next } : { roles: next });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    isSelected 
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary shadow-sm' 
                      : 'bg-surface-bg border-border-default text-content-secondary hover:border-brand-primary/40 hover:text-content-primary'
                  }`}
                >
                  {r.replace('_', ' ').toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
        <div className="pt-4 mt-2 border-t border-border-default flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-content-primary">Active Account</p>
            <p className="text-xs text-content-muted">Allow this user to log in</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={editingUser?.isActive ?? true} 
              onChange={e => setEditingUser(prev => prev ? { ...prev, isActive: e.target.checked } : { isActive: e.target.checked })} 
            />
            <div className="w-11 h-6 bg-surface-input rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-status-success"></div>
          </label>
        </div>
        <button type="submit" className="ui-button ui-button-md bg-brand-primary text-white w-full">Save Staff</button>
      </form>
    </Modal>
  );
};

export default StaffModal;
