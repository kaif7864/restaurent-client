import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Clock, Users, FileText } from 'lucide-react';
import { Reservation } from '@/services/reservation.service';
import { useQuery } from '@tanstack/react-query';
import { tableService } from '@/services/table.service';
import toast from 'react-hot-toast';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservation?: Reservation | null;
  onSave: (data: Partial<Reservation>) => void;
}

const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  onClose,
  reservation,
  onSave
}) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    guestCount: 2,
    tableId: '',
    specialRequests: '',
    status: 'pending' as Reservation['status']
  });

  const { data: tables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: tableService.getTables,
    enabled: isOpen
  });

  useEffect(() => {
    if (isOpen) {
      if (reservation) {
        setFormData({
          customerName: reservation.customerName,
          customerPhone: reservation.customerPhone,
          customerEmail: reservation.customerEmail || '',
          date: new Date(reservation.date).toISOString().split('T')[0],
          time: reservation.time,
          guestCount: reservation.guestCount,
          tableId: reservation.tableId || '',
          specialRequests: reservation.specialRequests || '',
          status: reservation.status
        });
      } else {
        setFormData({
          customerName: '',
          customerPhone: '',
          customerEmail: '',
          date: new Date().toISOString().split('T')[0],
          time: '19:00',
          guestCount: 2,
          tableId: '',
          specialRequests: '',
          status: 'pending'
        });
      }
    }
  }, [isOpen, reservation]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.customerPhone.length !== 10) {
      toast.error('Phone number must be exactly 10 digits');
      return;
    }
    onSave({
      ...formData,
      date: new Date(formData.date).toISOString()
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-surface-card w-full max-w-lg rounded-2xl shadow-xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-border-default shrink-0">
          <h2 className="text-xl font-bold text-content-primary font-display">
            {reservation ? 'Edit Reservation' : 'New Reservation'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-surface-elevated text-content-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary">Customer Name *</label>
              <input
                type="text"
                required
                value={formData.customerName}
                onChange={e => setFormData({...formData, customerName: e.target.value})}
                className="ui-input ui-input-md w-full"
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary">Phone Number *</label>
              <input
                type="tel"
                maxLength={10}
                required
                value={formData.customerPhone}
                onChange={e => setFormData({...formData, customerPhone: e.target.value.replace(/\D/g, '')})}
                className="ui-input ui-input-md w-full"
                placeholder="9876543210"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary">Email (Optional)</label>
              <input
                type="email"
                value={formData.customerEmail}
                onChange={e => setFormData({...formData, customerEmail: e.target.value})}
                className="ui-input ui-input-md w-full"
                placeholder="john@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4" /> Date *
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="ui-input ui-input-md w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Time *
              </label>
              <input
                type="time"
                required
                value={formData.time}
                onChange={e => setFormData({...formData, time: e.target.value})}
                className="ui-input ui-input-md w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary flex items-center gap-1.5">
                <Users className="w-4 h-4" /> Guest Count *
              </label>
              <input
                type="number"
                min="1"
                required
                value={formData.guestCount}
                onChange={e => setFormData({...formData, guestCount: parseInt(e.target.value) || 1})}
                className="ui-input ui-input-md w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary flex items-center gap-1.5">
                Table (Optional)
              </label>
              <select
                value={formData.tableId}
                onChange={e => setFormData({...formData, tableId: e.target.value})}
                className="ui-input ui-input-md w-full bg-surface-bg"
              >
                <option value="">Any Table</option>
                {tables.map((t: any) => (
                  <option key={t.id} value={t.id}>{t.name} (Cap: {t.capacity})</option>
                ))}
              </select>
            </div>
            
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-semibold text-content-secondary flex items-center gap-1.5">
                <FileText className="w-4 h-4" /> Special Requests
              </label>
              <textarea
                value={formData.specialRequests}
                onChange={e => setFormData({...formData, specialRequests: e.target.value})}
                className="ui-input ui-input-md w-full resize-none min-h-[80px]"
                placeholder="e.g. Window seat, Anniversary celebration..."
              />
            </div>
            
            {reservation && (
              <div className="col-span-2 space-y-1.5 border-t border-border-default pt-4 mt-2">
                <label className="text-sm font-semibold text-content-secondary">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  className="ui-input ui-input-md w-full bg-surface-bg"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no_show">No Show</option>
                </select>
              </div>
            )}
          </div>
          </div>

          <div className="flex gap-3 p-6 pt-4 border-t border-border-default shrink-0 bg-surface-card">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 ui-button ui-button-md bg-surface-elevated text-content-secondary hover:text-content-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 ui-button ui-button-md bg-brand-primary text-white hover:bg-brand-secondary shadow-sm"
            >
              {reservation ? 'Save Changes' : 'Create Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReservationModal;
