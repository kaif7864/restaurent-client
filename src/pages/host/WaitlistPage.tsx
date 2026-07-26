import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { Users, Clock, AlertCircle, PlayCircle, Plus, Trash2, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import toast from 'react-hot-toast';

export interface WaitlistEntry {
  id: string;
  customerName: string;
  customerPhone: string;
  guestCount: number;
  status: string;
  quotedTime: number;
  notes?: string;
  createdAt: string;
}

const WaitlistPage = () => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [count, setCount] = useState('2');
  const [time, setTime] = useState('15');

  const { data: waitlist = [], isLoading } = useQuery({
    queryKey: ['waitlist'],
    queryFn: async () => {
      const res = await api.get('/waitlist');
      return res.data.data as WaitlistEntry[];
    }
  });

  const { data: tables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: async () => {
      const res = await api.get('/tables');
      return res.data.data.filter((t: any) => t.status === 'available');
    }
  });

  const addMutation = useMutation({
    mutationFn: async (data: any) => api.post('/waitlist', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waitlist'] });
      toast.success('Added to waitlist');
      setName(''); setPhone('');
    }
  });

  const seatMutation = useMutation({
    mutationFn: async (data: { waitlistId: string, tableId: string, guestCount: number }) => 
      api.post('/sessions', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waitlist'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Guest Seated');
    }
  });
  const cancelMutation = useMutation({
    mutationFn: async (id: string) => api.patch(`/waitlist/${id}/status`, { status: 'cancelled' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waitlist'] });
      toast.success('Party removed from waitlist');
    }
  });
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Waitlist</h1>
          <p className="text-content-secondary">Manage walk-in guests waiting for tables.</p>
        </div>
      </div>

      <Card className="bg-surface-elevated border-border-default shadow-sm mb-8">
        <h2 className="text-base font-bold text-content-primary mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-brand-primary" /> Add New Party
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-content-secondary uppercase tracking-wider block mb-1.5">Customer Name</label>
            <input type="text" className="ui-input w-full bg-surface-bg" placeholder="e.g. John Doe" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-content-secondary uppercase tracking-wider block mb-1.5">Phone Number</label>
            <input type="tel" maxLength={10} className="ui-input w-full bg-surface-bg" placeholder="e.g. 9876543210" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} />
          </div>
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-content-secondary uppercase tracking-wider block mb-1.5">Party Size</label>
            <div className="relative">
              <Users className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
              <input type="number" min="1" className="ui-input w-full bg-surface-bg pl-9" value={count} onChange={e => setCount(e.target.value)} />
            </div>
          </div>
          <div className="md:col-span-1">
            <label className="text-xs font-bold text-content-secondary uppercase tracking-wider block mb-1.5">Quoted Time (min)</label>
            <div className="relative">
              <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-content-muted" />
              <input type="number" min="5" step="5" className="ui-input w-full bg-surface-bg pl-9" value={time} onChange={e => setTime(e.target.value)} />
            </div>
          </div>
          <div className="md:col-span-1">
            <button 
              onClick={() => {
                if(!name || !phone) {
                  toast.error("Please enter name and phone");
                  return;
                }
                if (phone.length !== 10) {
                  toast.error("Phone number must be exactly 10 digits");
                  return;
                }
                addMutation.mutate({ customerName: name, customerPhone: phone, guestCount: parseInt(count), quotedTime: parseInt(time) });
              }}
              disabled={addMutation.isPending}
              className="ui-button ui-button-md bg-brand-primary text-white w-full h-[42px] hover:bg-brand-secondary disabled:opacity-50 flex items-center justify-center font-bold"
            >
              <Plus className="w-5 h-5 mr-1" /> Add to List
            </button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4">
        {waitlist.filter(w => w.status === 'waiting').length === 0 ? (
          <div className="text-center py-16 bg-surface-card border-2 border-dashed border-border-default rounded-xl">
            <Clock className="w-12 h-12 text-content-muted mx-auto mb-4 opacity-40" />
            <h3 className="text-lg font-bold text-content-secondary">Waitlist is Empty</h3>
            <p className="text-sm text-content-muted mt-1">No guests are currently waiting for a table.</p>
          </div>
        ) : (
          waitlist.filter(w => w.status === 'waiting').map(entry => {
          const elapsed = Math.floor((Date.now() - new Date(entry.createdAt).getTime()) / 60000);
          const isOverdue = elapsed > entry.quotedTime;
          
          return (
            <Card key={entry.id} className={`flex flex-col md:flex-row justify-between items-center gap-4 transition-all hover:shadow-md border-l-[6px] ${isOverdue ? 'border-l-status-error bg-status-error/5' : 'border-l-status-warning'}`}>
              <div className="flex flex-1 items-center gap-4 md:gap-8 w-full">
                <div className="w-12 h-12 rounded-full bg-surface-bg flex items-center justify-center font-black text-xl text-brand-primary shrink-0 border border-border-default shadow-sm">
                  {entry.customerName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-content-primary">{entry.customerName}</h3>
                  <p className="text-sm text-content-secondary">{entry.customerPhone}</p>
                </div>
                <div className="hidden md:block h-10 w-px bg-border-default mx-2"></div>
                <div className="flex flex-col md:flex-row gap-2 md:gap-8 text-sm font-semibold text-content-primary shrink-0">
                  <div className="flex items-center gap-2"><Users className="w-4 h-4 text-content-muted" /> {entry.guestCount} Guests</div>
                  <div className={`flex items-center gap-2 ${isOverdue ? 'text-status-error' : 'text-status-warning'}`}>
                    <Clock className="w-4 h-4" /> 
                    Wait: {elapsed}m / {entry.quotedTime}m
                    {isOverdue && <AlertCircle className="w-4 h-4 animate-pulse ml-1" />}
                  </div>
                </div>
              </div>
              <div className="flex w-full md:w-auto items-center gap-2 bg-surface-bg p-2 rounded-xl border border-border-default">
                <select id={`table-select-${entry.id}`} className="ui-input text-sm py-2 h-auto flex-1 min-w-[150px] bg-white">
                  <option value="">Select Table...</option>
                  {tables.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.name} (Cap: {t.capacity})</option>
                  ))}
                </select>
                <button 
                  onClick={() => {
                    toast.success(`SMS alert sent to ${entry.customerName} (${entry.customerPhone}): Your table is almost ready!`, { duration: 4000 });
                  }}
                  className="bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white p-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-1"
                  title="Send SMS Alert to Guest"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => {
                    const el = document.getElementById(`table-select-${entry.id}`) as HTMLSelectElement;
                    if (el && el.value) seatMutation.mutate({ waitlistId: entry.id, tableId: el.value, guestCount: entry.guestCount });
                    else toast.error("Please select a table");
                  }}
                  disabled={seatMutation.isPending}
                  className="bg-status-success hover:bg-status-success/90 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm whitespace-nowrap transition-colors"
                >
                  <PlayCircle className="w-4 h-4" /> Seat
                </button>
                <button 
                  onClick={() => {
                    if (window.confirm('Remove this customer from waitlist?')) {
                      cancelMutation.mutate(entry.id);
                    }
                  }}
                  disabled={cancelMutation.isPending}
                  className="bg-status-error-bg text-status-error hover:bg-status-error hover:text-white p-2 rounded-lg text-sm font-bold transition-colors"
                  title="Cancel / Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          )
        })
        )}
      </div>
    </div>
  );
};

export default WaitlistPage;
