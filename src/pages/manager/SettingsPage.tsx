import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Settings, Save } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    settings: {
      taxRate: 5,
      receiptFooter: 'Thank you for dining with us!',
      currency: 'INR'
    }
  });

  const { data: restaurant, isLoading } = useQuery({
    queryKey: ['restaurant-settings'],
    queryFn: async () => {
      const res = await api.get('/restaurants/settings');
      return res.data.data;
    }
  });

  useEffect(() => {
    if (restaurant) {
      setFormData({
        name: restaurant.name || '',
        email: restaurant.email || '',
        phone: restaurant.phone || '',
        address: restaurant.address || '',
        settings: {
          taxRate: restaurant.settings?.taxRate || 5,
          receiptFooter: restaurant.settings?.receiptFooter || 'Thank you for dining with us!',
          currency: restaurant.settings?.currency || 'INR'
        }
      });
    }
  }, [restaurant]);

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData) => api.put('/restaurants/settings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-settings'] });
      toast.success('Settings saved successfully');
    },
    onError: () => {
      toast.error('Failed to save settings');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  if (isLoading) return <div className="p-8 text-center text-content-muted">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Restaurant Settings</h1>
          <p className="text-content-secondary">Configure your restaurant profile and preferences.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-4">
          <h3 className="text-lg font-bold text-content-primary border-b border-border-default pb-2">General Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold mb-1 block">Restaurant Name</label>
              <input type="text" className="ui-input w-full" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Email</label>
              <input type="email" className="ui-input w-full" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Phone</label>
              <input type="text" className="ui-input w-full" value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Address</label>
              <input type="text" className="ui-input w-full" value={formData.address} onChange={e => setFormData(p => ({ ...p, address: e.target.value }))} />
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="text-lg font-bold text-content-primary border-b border-border-default pb-2">Preferences</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold mb-1 block">Tax Rate (%)</label>
              <input type="number" step="0.01" className="ui-input w-full" value={formData.settings.taxRate} onChange={e => setFormData(p => ({ ...p, settings: { ...p.settings, taxRate: Number(e.target.value) } }))} />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Currency Code</label>
              <input type="text" className="ui-input w-full" value={formData.settings.currency} onChange={e => setFormData(p => ({ ...p, settings: { ...p.settings, currency: e.target.value } }))} placeholder="e.g. INR, USD" />
            </div>
            <div className="col-span-full">
              <label className="text-sm font-semibold mb-1 block">Receipt Footer Message</label>
              <input type="text" className="ui-input w-full" value={formData.settings.receiptFooter} onChange={e => setFormData(p => ({ ...p, settings: { ...p.settings, receiptFooter: e.target.value } }))} />
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <button type="submit" disabled={saveMutation.isPending} className="ui-button ui-button-md bg-brand-primary text-white">
            <Save className="w-5 h-5 mr-2" />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
