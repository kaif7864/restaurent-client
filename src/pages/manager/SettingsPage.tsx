import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Save, Building2, Mail, Phone, MapPin, Percent, DollarSign, ReceiptText } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';

const SettingsSkeleton = () => (
  <div className="space-y-6 max-w-4xl animate-pulse">
    <div className="flex justify-between items-center">
      <div className="space-y-2">
        <div className="h-7 bg-surface-input rounded-md w-48" />
        <div className="h-4 bg-surface-input rounded-md w-72" />
      </div>
      <div className="h-10 bg-surface-input rounded-xl w-28" />
    </div>

    <div className="bg-surface-card border border-border-default rounded-2xl p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="space-y-2">
            <div className="h-4 bg-surface-input rounded-md w-1/3" />
            <div className="h-10 bg-surface-input rounded-xl w-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SettingsPage = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isOwner = user?.roles?.includes('owner');
  const setGlobalSettings = useSettingsStore(state => state.setSettings);

  const [isEditing, setIsEditing] = useState(false);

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
      const updatedSettings = {
        name: restaurant.name || '',
        email: restaurant.email || '',
        phone: restaurant.phone || '',
        address: restaurant.address || '',
        taxRate: restaurant.settings?.taxRate || 5,
        receiptFooter: restaurant.settings?.receiptFooter || 'Thank you for dining with us!',
        currency: restaurant.settings?.currency || 'INR'
      };
      
      setFormData({
        name: updatedSettings.name,
        email: updatedSettings.email,
        phone: updatedSettings.phone,
        address: updatedSettings.address,
        settings: {
          taxRate: updatedSettings.taxRate,
          receiptFooter: updatedSettings.receiptFooter,
          currency: updatedSettings.currency
        }
      });
      
      setGlobalSettings(updatedSettings);
    }
  }, [restaurant, setGlobalSettings]);

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData) => api.put('/restaurants/settings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-settings'] });
      toast.success('Settings saved successfully');
      setIsEditing(false);
    },
    onError: () => {
      toast.error('Failed to save settings');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  if (isLoading) return <SettingsSkeleton />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Restaurant Settings</h1>
          <p className="text-content-secondary">Configure your restaurant profile and preferences.</p>
        </div>
        <div>
          {!isEditing ? (
            <button 
              type="button" 
              onClick={() => setIsEditing(true)} 
              className="ui-button ui-button-md bg-surface-elevated text-content-primary border border-border-default hover:bg-surface-hover"
            >
              Edit Settings
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                type="button" 
                onClick={() => {
                  setIsEditing(false);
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
                }} 
                className="ui-button ui-button-md bg-surface-elevated text-content-primary border border-border-default hover:bg-surface-hover"
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handleSubmit}
                disabled={saveMutation.isPending} 
                className="ui-button ui-button-md bg-brand-primary text-white"
              >
                <Save className="w-5 h-5 mr-2" />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="space-y-6 shadow-sm">
          <div className="border-b border-border-default pb-4">
            <h3 className="text-lg font-bold text-content-primary">General Information</h3>
            <p className="text-sm text-content-secondary mt-1">Details that will appear on receipts and reports.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-primary block">Restaurant Name</label>
              <div className="relative">
                <Building2 className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input type="text" className={`ui-input ui-input-md w-full pl-10 ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required disabled={!isEditing} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-primary block">Email</label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input type="email" className={`ui-input ui-input-md w-full pl-10 ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} required disabled={!isEditing} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-primary block">Phone</label>
              <div className="relative">
                <Phone className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input type="text" className={`ui-input ui-input-md w-full pl-10 ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} disabled={!isEditing} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-primary block">Address</label>
              <div className="relative">
                <MapPin className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input type="text" className={`ui-input ui-input-md w-full pl-10 ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.address} onChange={e => setFormData(p => ({ ...p, address: e.target.value }))} disabled={!isEditing} />
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-6 shadow-sm">
          <div className="border-b border-border-default pb-4">
            <h3 className="text-lg font-bold text-content-primary">Preferences</h3>
            <p className="text-sm text-content-secondary mt-1">Financial and operational settings.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isOwner && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-content-primary block">Tax Rate (%)</label>
                  <div className="relative">
                    <Percent className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                    <input type="number" step="0.01" className={`ui-input ui-input-md w-full pl-10 ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.settings.taxRate} onChange={e => setFormData(p => ({ ...p, settings: { ...p.settings, taxRate: Number(e.target.value) } }))} disabled={!isEditing} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-content-primary block">Currency Code</label>
                  <div className="relative">
                    <DollarSign className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                    <input type="text" className={`ui-input ui-input-md w-full pl-10 uppercase ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.settings.currency} onChange={e => setFormData(p => ({ ...p, settings: { ...p.settings, currency: e.target.value.toUpperCase() } }))} placeholder="INR" disabled={!isEditing} />
                  </div>
                </div>
              </>
            )}
            <div className={isOwner ? "col-span-full space-y-1.5" : "col-span-1 md:col-span-2 space-y-1.5"}>
              <label className="text-sm font-semibold text-content-primary block">Receipt Footer Message</label>
              <div className="relative">
                <ReceiptText className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
                <input type="text" className={`ui-input ui-input-md w-full pl-10 ${!isEditing ? 'opacity-70 bg-surface-input/50' : ''}`} value={formData.settings.receiptFooter} onChange={e => setFormData(p => ({ ...p, settings: { ...p.settings, receiptFooter: e.target.value } }))} placeholder="Thank you for dining with us!" disabled={!isEditing} />
              </div>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
};

export default SettingsPage;
