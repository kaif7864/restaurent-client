import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Users, Calendar, Clock, CheckCircle, XCircle, Search } from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';
import { TableSkeleton } from '@/components/ui/Skeleton';

const AttendancePage = () => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [search, setSearch] = useState('');

  // Fetch all staff to know who is supposed to be present
  const { data: staffList = [], isLoading: isLoadingStaff } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => {
      const res = await api.get('/staff');
      return res.data.data;
    }
  });

  // Fetch all time logs
  const { data: timeLogs = [], isLoading: isLoadingLogs } = useQuery({
    queryKey: ['timeLogs'],
    queryFn: async () => {
      const res = await api.get('/staff/time-logs');
      return res.data.data;
    }
  });

  const isLoading = isLoadingStaff || isLoadingLogs;

  const attendanceData = useMemo(() => {
    if (!staffList.length) return [];

    const dateTarget = new Date(selectedDate);

    // Filter logs for selected date
    const logsForDate = timeLogs.filter((log: any) => 
      isSameDay(parseISO(log.clockIn), dateTarget)
    );

    return staffList.map((staff: any) => {
      const staffLogs = logsForDate.filter((log: any) => log.userId === staff.id);
      
      const isPresent = staffLogs.length > 0;
      
      // Calculate total duration for the day
      let totalHours = 0;
      let firstIn = null;
      let lastOut = null;

      if (isPresent) {
        firstIn = new Date(staffLogs[staffLogs.length - 1].clockIn); // Logs are desc by clockIn, so last in array is first
        const latestOutStr = staffLogs[0].clockOut;
        lastOut = latestOutStr ? new Date(latestOutStr) : null;

        staffLogs.forEach((log: any) => {
          if (log.clockOut) {
            const diff = new Date(log.clockOut).getTime() - new Date(log.clockIn).getTime();
            totalHours += diff / (1000 * 60 * 60);
          }
        });
      }

      // If active now (no clockOut for the latest log)
      const isActiveNow = staffLogs.length > 0 && !staffLogs[0].clockOut;

      return {
        ...staff,
        isPresent,
        isActiveNow,
        firstIn,
        lastOut,
        totalHours: totalHours > 0 ? totalHours.toFixed(2) : '-'
      };
    }).filter((s: any) => {
      if (!search) return true;
      return s.name.toLowerCase().includes(search.toLowerCase());
    });
  }, [staffList, timeLogs, selectedDate, search]);

  const presentCount = attendanceData.filter((s: any) => s.isPresent).length;
  const absentCount = attendanceData.length - presentCount;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* ── HEADER ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Users className="w-6 h-6 text-brand-primary" />
            </div>
            Staff Attendance
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">
            Track daily presence and total hours worked.
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-surface-card p-2 rounded-xl border border-border-default shadow-sm">
          <Calendar className="w-5 h-5 text-content-muted ml-2" />
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="bg-transparent border-none focus:ring-0 text-sm font-semibold text-content-primary cursor-pointer outline-none w-[130px]"
          />
        </div>
      </div>

      {/* ── SUMMARY CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4 p-5">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Total Staff</p>
            <p className="text-2xl font-black text-content-primary">{attendanceData.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="w-12 h-12 rounded-2xl bg-status-success-bg flex items-center justify-center text-status-success">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Present Today</p>
            <p className="text-2xl font-black text-status-success">{presentCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="w-12 h-12 rounded-2xl bg-status-error-bg flex items-center justify-center text-status-error">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Absent Today</p>
            <p className="text-2xl font-black text-status-error">{absentCount}</p>
          </div>
        </Card>
      </div>

      {/* ── LIST ── */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-border-default flex items-center justify-between bg-surface-bg/50">
          <h2 className="font-bold text-content-primary">Attendance Record</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search staff..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ui-input pl-9 h-9 text-sm w-[250px]"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-6"><TableSkeleton /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-elevated text-content-muted text-xs uppercase tracking-wider border-b border-border-default">
                  <th className="p-4 font-semibold">Staff Member</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">First In</th>
                  <th className="p-4 font-semibold">Last Out</th>
                  <th className="p-4 font-semibold">Total Hours</th>
                </tr>
              </thead>
              <tbody>
                {attendanceData.map((staff: any) => (
                  <tr key={staff.id} className="border-b border-border-default hover:bg-surface-bg/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-primary/10 flex items-center justify-center font-bold text-brand-primary">
                          {staff.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-content-primary">{staff.name}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {staff.roles?.slice(0, 2).map((r: string) => (
                          <span key={r} className="px-2 py-0.5 bg-surface-bg border border-border-default rounded text-[10px] font-bold uppercase text-content-secondary">
                            {r.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      {staff.isPresent ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-status-success-bg text-status-success border border-status-success/20 rounded-lg text-xs font-bold">
                          <CheckCircle className="w-3.5 h-3.5" /> Present
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-status-error-bg text-status-error border border-status-error/20 rounded-lg text-xs font-bold opacity-80">
                          <XCircle className="w-3.5 h-3.5" /> Absent
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-content-secondary font-medium text-sm">
                      {staff.firstIn ? format(staff.firstIn, 'hh:mm a') : '-'}
                    </td>
                    <td className="p-4 text-content-secondary font-medium text-sm">
                      {staff.isActiveNow ? (
                        <span className="inline-flex items-center gap-1 text-status-warning text-xs font-bold animate-pulse">
                          <Clock className="w-3 h-3" /> Active Now
                        </span>
                      ) : (
                        staff.lastOut ? format(staff.lastOut, 'hh:mm a') : '-'
                      )}
                    </td>
                    <td className="p-4 font-mono font-bold text-content-primary">
                      {staff.totalHours !== '-' ? `${staff.totalHours}h` : '-'}
                    </td>
                  </tr>
                ))}
                {attendanceData.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-content-muted">
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AttendancePage;
