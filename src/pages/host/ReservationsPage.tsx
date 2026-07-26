import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationService, Reservation } from '@/services/reservation.service';
import { Calendar, Clock, Users, Plus, Phone, Search, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import ReservationModal from '@/components/modals/ReservationModal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  pending: { label: 'Pending', dot: 'bg-status-warning', badge: 'bg-status-warning-bg text-status-warning border-status-warning/20' },
  confirmed: { label: 'Confirmed', dot: 'bg-status-success', badge: 'bg-status-success-bg text-status-success border-status-success/20' },
  completed: { label: 'Completed', dot: 'bg-status-info', badge: 'bg-status-info-bg text-status-info border-status-info/20' },
  cancelled: { label: 'Cancelled', dot: 'bg-status-error', badge: 'bg-status-error-bg text-status-error border-status-error/20' },
  no_show: { label: 'No Show', dot: 'bg-content-muted', badge: 'bg-surface-elevated text-content-muted border-border-strong' },
};

const ReservationsPage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['reservations'],
    queryFn: reservationService.getReservations
  });

  const createMutation = useMutation({
    mutationFn: reservationService.createReservation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Reservation created');
      setIsModalOpen(false);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create reservation')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<Reservation> }) => reservationService.updateReservation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Reservation updated');
      setIsModalOpen(false);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update reservation')
  });

  const deleteMutation = useMutation({
    mutationFn: reservationService.deleteReservation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Reservation deleted');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete reservation')
  });

  const seatMutation = useMutation({
    mutationFn: async (data: { reservationId: string, tableId: string, guestCount: number }) => 
      api.post('/sessions', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Guest Seated');
    }
  });

  const handleSave = (data: Partial<Reservation>) => {
    if (editingReservation) {
      updateMutation.mutate({ id: editingReservation.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this reservation?')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredReservations = reservations.filter(res => {
    const matchesSearch = res.customerName.toLowerCase().includes(search.toLowerCase()) || 
                          res.customerPhone.includes(search);
    const matchesDate = res.date.startsWith(selectedDate);
    return matchesSearch && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Calendar className="w-6 h-6 text-brand-primary" />
            </div>
            Reservations
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">Manage upcoming table bookings and guest lists.</p>
        </div>
        
        <div className="flex gap-3">
          <div className="flex bg-surface-card p-1 rounded-xl border border-border-default shadow-sm">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list' ? 'bg-brand-primary text-white shadow-sm' : 'text-content-secondary hover:text-content-primary'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'calendar' ? 'bg-brand-primary text-white shadow-sm' : 'text-content-secondary hover:text-content-primary'
              }`}
            >
              Calendar View
            </button>
          </div>

          <button 
            onClick={() => { setEditingReservation(null); setIsModalOpen(true); }}
            className="ui-button ui-button-md bg-brand-primary text-white hover:bg-brand-secondary shadow-sm whitespace-nowrap"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Reservation
          </button>
        </div>
      </div>

      <div className="bg-surface-card border border-border-default rounded-xl p-4 flex flex-col sm:flex-row gap-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ui-input ui-input-md w-full pl-9"
          />
        </div>
        <div className="relative">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="ui-input ui-input-md w-full sm:w-auto"
          />
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <Card className="p-4">
          <h2 className="text-base font-bold text-content-primary mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-primary" /> Month Calendar
          </h2>
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-content-muted uppercase mb-2">
            <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }).map((_, i) => {
              const dayNum = i + 1;
              const dateStr = `2026-07-${dayNum < 10 ? '0' + dayNum : dayNum}`;
              const countForDay = reservations.filter((r: any) => r.date.startsWith(dateStr)).length;
              const isSelected = selectedDate === dateStr;

              return (
                <button
                  key={dayNum}
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setViewMode('list');
                  }}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-between h-20 transition-all ${
                    isSelected 
                      ? 'border-brand-primary bg-brand-primary/10 shadow-sm' 
                      : 'border-border-default bg-surface-bg hover:border-brand-primary/50'
                  }`}
                >
                  <span className="font-bold text-sm text-content-primary">{dayNum}</span>
                  {countForDay > 0 ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-primary text-white">
                      {countForDay} Bookings
                    </span>
                  ) : (
                    <span className="text-[10px] text-content-muted">Free</span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>
      ) : isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-surface-card h-24 rounded-xl border border-border-default" />
          ))}
        </div>
      ) : filteredReservations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-content-muted bg-surface-card rounded-2xl border border-border-default border-dashed">
          <AlertCircle className="w-12 h-12 mb-4 opacity-50" />
          <h2 className="text-xl font-bold text-content-primary">No reservations found</h2>
          <p className="text-content-secondary mt-1">No bookings for {format(new Date(selectedDate), 'MMM do, yyyy')}.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredReservations.map(reservation => {
            const statusCfg = STATUS_CONFIG[reservation.status];
            return (
              <Card key={reservation.id} noPadding className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 border-l-[6px] border-l-brand-primary hover:shadow-md transition-shadow">
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-12 w-full sm:w-auto">
                  
                  {/* Time & Date */}
                  <div className="flex flex-col justify-center min-w-[100px]">
                    <div className="flex items-center gap-1.5 text-brand-primary font-bold text-xl">
                      <Clock className="w-5 h-5" />
                      {reservation.time}
                    </div>
                    <span className="text-xs font-semibold text-content-muted uppercase tracking-wider mt-1">
                      {format(new Date(reservation.date), 'MMM do, yyyy')}
                    </span>
                  </div>

                  {/* Customer Info */}
                  <div className="flex flex-col justify-center">
                    <h3 className="font-bold text-lg text-content-primary">{reservation.customerName}</h3>
                    <div className="flex items-center gap-2 text-content-secondary text-sm font-medium mt-1">
                      <Phone className="w-3.5 h-3.5" />
                      {reservation.customerPhone}
                    </div>
                    {reservation.specialRequests && (
                      <p className="text-xs text-status-warning bg-status-warning-bg border border-status-warning/20 px-2 py-0.5 rounded mt-2 inline-block font-medium">
                        📝 {reservation.specialRequests}
                      </p>
                    )}
                  </div>

                  {/* Table & Guests */}
                  <div className="flex flex-row sm:flex-col gap-4 sm:gap-2 items-center sm:items-start justify-center text-sm font-semibold text-content-primary border-t sm:border-t-0 sm:border-l border-border-default pt-4 sm:pt-0 sm:pl-8">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-content-muted" />
                      {reservation.guestCount} Guests
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-sm border border-content-muted flex items-center justify-center">
                        <span className="text-[10px] text-content-muted font-bold">T</span>
                      </div>
                      {reservation.table ? `Table ${reservation.table.name}` : 'No Table Assigned'}
                    </div>
                  </div>
                </div>

                {/* Actions & Status */}
                <div className="flex items-center gap-4 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${statusCfg.badge}`}>
                    <span className={`w-2 h-2 rounded-full ${statusCfg.dot}`} />
                    {statusCfg.label}
                  </span>
                  
                  <div className="flex items-center gap-2">
                    {reservation.status === 'confirmed' && reservation.tableId && (
                      <button 
                        onClick={() => seatMutation.mutate({ reservationId: reservation.id, tableId: reservation.tableId!, guestCount: reservation.guestCount })}
                        className="bg-brand-primary text-white hover:brightness-110 text-xs px-3 py-1.5 rounded-lg font-bold shadow-sm transition-all"
                      >
                        Seat Guest
                      </button>
                    )}
                    <button 
                      onClick={() => { setEditingReservation(reservation); setIsModalOpen(true); }}
                      className="p-2 hover:bg-surface-elevated text-content-secondary hover:text-brand-primary rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(reservation.id)}
                      className="p-2 hover:bg-status-error-bg text-content-secondary hover:text-status-error rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <ReservationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        reservation={editingReservation}
        onSave={handleSave}
      />
    </div>
  );
};

export default ReservationsPage;
