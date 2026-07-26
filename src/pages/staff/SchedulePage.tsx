import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Calendar, Clock, Plus, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SchedulePage = () => {
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [selectedShift, setSelectedShift] = useState<string>('morning');

  const { data: staffList = [] } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => {
      const res = await api.get('/staff');
      return res.data.data;
    }
  });

  const { data: schedules = [], isLoading: isLoadingSchedules } = useQuery({
    queryKey: ['schedules'],
    queryFn: async () => {
      const res = await api.get('/schedule');
      return res.data.data;
    }
  });

  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(currentWeekStart, i));

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Calendar className="w-6 h-6 text-brand-primary" />
            </div>
            Staff Work Schedule
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">
            Manage weekly staff shifts and time assignments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-surface-card p-1.5 rounded-xl border border-border-default shadow-sm">
            <button 
              onClick={() => setCurrentWeekStart(prev => addDays(prev, -7))}
              className="p-1.5 hover:bg-surface-elevated rounded-lg text-content-secondary transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold px-3 text-content-primary">
              {format(currentWeekStart, 'MMM dd')} - {format(addDays(currentWeekStart, 6), 'MMM dd, yyyy')}
            </span>
            <button 
              onClick={() => setCurrentWeekStart(prev => addDays(prev, 7))}
              className="p-1.5 hover:bg-surface-elevated rounded-lg text-content-secondary transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Shift Type Filter Tabs */}
      <div className="flex gap-2 bg-surface-card p-1.5 rounded-xl border border-border-default w-fit shadow-sm">
        {[
          { id: 'morning', label: 'Morning (8AM - 4PM)' },
          { id: 'evening', label: 'Evening (4PM - 12AM)' },
          { id: 'night', label: 'Night Shift (12AM - 8AM)' }
        ].map((shift) => (
          <button
            key={shift.id}
            onClick={() => setSelectedShift(shift.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              selectedShift === shift.id 
                ? 'bg-brand-primary text-white shadow-sm' 
                : 'text-content-secondary hover:text-content-primary hover:bg-surface-elevated'
            }`}
          >
            {shift.label}
          </button>
        ))}
      </div>

      {/* Weekly Schedule Grid */}
      <Card className="p-0 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-border-default bg-surface-elevated text-center divide-x divide-border-default">
          {weekDays.map((day, idx) => (
            <div key={idx} className="p-3">
              <p className="text-xs font-bold text-content-muted uppercase tracking-wider">{DAYS[idx]}</p>
              <p className="text-sm font-black text-content-primary mt-0.5">{format(day, 'dd')}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-border-default min-h-[350px]">
          {weekDays.map((day, idx) => {
            const dateStr = day.toISOString().split('T')[0];
            const daySchedules = schedules.filter((s: any) => s.date.startsWith(dateStr) && s.shift === selectedShift);

            return (
              <div key={idx} className="p-3 space-y-2 bg-surface-bg/30">
                {daySchedules.map((item: any) => (
                  <div 
                    key={item.id}
                    className="p-2 bg-surface-card border border-border-default rounded-lg shadow-sm flex flex-col gap-1 hover:border-brand-primary/40 transition-colors"
                  >
                    <p className="text-xs font-bold text-content-primary truncate">{item.user?.name || 'Staff'}</p>
                    <span className="text-[10px] font-semibold text-content-muted uppercase bg-surface-elevated px-1.5 py-0.5 rounded w-fit">
                      {item.user?.roles?.[0] || 'Staff'}
                    </span>
                  </div>
                ))}
                {daySchedules.length === 0 && (
                  <p className="text-[11px] text-content-muted text-center py-4 italic">No shift</p>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default SchedulePage;
