import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Plus, Edit2, Trash2, Shield, Mail, Key } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

const ROLES = ['manager', 'host', 'waiter', 'bartender', 'cook', 'expo', 'busser', 'cashier'];

const StaffPage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [password, setPassword] = useState('');

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => {
      const res = await api.get('/staff');
      return res.data.data as User[];
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (editingUser?.id) return api.put(`/staff/${editingUser.id}`, data);
      return api.post('/staff', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success(editingUser?.id ? 'Staff updated' : 'Staff added');
      setIsModalOpen(false);
      setEditingUser(null);
      setPassword('');
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser?.name || !editingUser?.email || !editingUser?.role) {
      return toast.error('Fill required fields');
    }
    saveMutation.mutate({
      name: editingUser.name,
      email: editingUser.email,
      role: editingUser.role,
      isActive: editingUser.isActive ?? true,
      ...(password ? { password } : {})
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Staff Management</h1>
          <p className="text-content-secondary">Manage your team and their roles.</p>
        </div>
        <button 
          onClick={() => { setEditingUser({ role: 'waiter', isActive: true }); setIsModalOpen(true); }}
          className="ui-button ui-button-md bg-brand-primary text-white"
        >
          <Plus className="w-5 h-5 mr-1" /> Add Staff Member
        </button>
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-elevated border-b border-border-default text-content-muted text-sm uppercase tracking-wider">
              <th className="p-4 font-semibold">Name</th>
              <th className="p-4 font-semibold">Email</th>
              <th className="p-4 font-semibold">Role</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map(user => (
              <tr key={user.id} className="border-b border-border-default hover:bg-surface-bg/50 transition-colors">
                <td className="p-4 font-bold text-content-primary">{user.name}</td>
                <td className="p-4 text-content-secondary flex items-center gap-2">
                  <Mail className="w-4 h-4" /> {user.email}
                </td>
                <td className="p-4 text-content-secondary capitalize flex items-center gap-2">
                  <Shield className="w-4 h-4" /> {user.role}
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${user.isActive ? 'bg-status-success-bg text-status-success' : 'bg-status-error-bg text-status-error'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => { setEditingUser(user); setIsModalOpen(true); }}
                    className="p-2 hover:bg-surface-elevated text-content-secondary hover:text-brand-primary rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {staff.length === 0 && !isLoading && (
          <div className="p-8 text-center text-content-muted">No staff found. Add one above!</div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingUser(null); setPassword(''); }} title={editingUser?.id ? "Edit Staff" : "Add Staff"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-sm font-semibold mb-1 block">Name</label>
            <input type="text" className="ui-input w-full" value={editingUser?.name || ''} onChange={e => setEditingUser(prev => ({ ...prev, name: e.target.value }))} required />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1 block">Email</label>
            <input type="email" className="ui-input w-full" value={editingUser?.email || ''} onChange={e => setEditingUser(prev => ({ ...prev, email: e.target.value }))} required />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1 block">Password {editingUser?.id && '(Leave blank to keep current)'}</label>
            <input type="password" className="ui-input w-full" value={password} onChange={e => setPassword(e.target.value)} required={!editingUser?.id} />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1 block">Role</label>
            <select className="ui-input w-full" value={editingUser?.role || 'waiter'} onChange={e => setEditingUser(prev => ({ ...prev, role: e.target.value }))}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="isActive" checked={editingUser?.isActive ?? true} onChange={e => setEditingUser(prev => ({ ...prev, isActive: e.target.checked }))} />
            <label htmlFor="isActive" className="text-sm font-semibold">Active Account</label>
          </div>
          <button type="submit" className="ui-button ui-button-md bg-brand-primary text-white w-full">Save Staff</button>
        </form>
      </Modal>
    </div>
  );
};

export default StaffPage;
