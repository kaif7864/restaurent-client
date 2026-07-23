import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { Users, Clock, AlertCircle, PlayCircle, Plus } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Waitlist</h1>
          <p className="text-content-secondary">Manage walk-in guests waiting for tables.</p>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="md:col-span-1">
            <label className="text-sm font-semibold block mb-1">Name</label>
            <input type="text" className="ui-input w-full" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="md:col-span-1">
            <label className="text-sm font-semibold block mb-1">Phone</label>
            <input type="text" className="ui-input w-full" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="md:col-span-1">
            <label className="text-sm font-semibold block mb-1">Guests</label>
            <input type="number" className="ui-input w-full" value={count} onChange={e => setCount(e.target.value)} />
          </div>
          <div className="md:col-span-1">
            <label className="text-sm font-semibold block mb-1">Wait (min)</label>
            <input type="number" className="ui-input w-full" value={time} onChange={e => setTime(e.target.value)} />
          </div>
          <div className="md:col-span-1">
            <button 
              onClick={() => addMutation.mutate({ customerName: name, customerPhone: phone, guestCount: parseInt(count), quotedTime: parseInt(time) })}
              className="ui-button ui-button-md bg-brand-primary text-white w-full h-[42px]"
            >
              <Plus className="w-5 h-5 mr-1" /> Add Guest
            </button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4">
        {waitlist.filter(w => w.status === 'waiting').map(entry => {
          const elapsed = Math.floor((Date.now() - new Date(entry.createdAt).getTime()) / 60000);
          return (
            <Card key={entry.id} className="flex justify-between items-center border-l-[6px] border-l-status-warning">
              <div className="flex gap-8">
                <div>
                  <h3 className="font-bold text-lg">{entry.customerName}</h3>
                  <p className="text-sm text-content-secondary">{entry.customerPhone}</p>
                </div>
                <div className="flex flex-col justify-center text-sm font-semibold text-content-primary">
                  <div className="flex items-center gap-2"><Users className="w-4 h-4 text-content-muted" /> {entry.guestCount} Guests</div>
                  <div className="flex items-center gap-2 text-status-warning"><Clock className="w-4 h-4" /> Wait: {elapsed} / {entry.quotedTime} min</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <select id={`table-select-${entry.id}`} className="ui-input text-sm py-1.5 h-auto">
                  <option value="">Select Table...</option>
                  {tables.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.name} (Cap: {t.capacity})</option>
                  ))}
                </select>
                <button 
                  onClick={() => {
                    const el = document.getElementById(`table-select-${entry.id}`) as HTMLSelectElement;
                    if (el && el.value) seatMutation.mutate({ waitlistId: entry.id, tableId: el.value, guestCount: entry.guestCount });
                  }}
                  className="bg-status-success text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm"
                >
                  <PlayCircle className="w-4 h-4" /> Seat Guest
                </button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  );
};

export default WaitlistPage;
