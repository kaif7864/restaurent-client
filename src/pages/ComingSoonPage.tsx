import React from 'react';
import { useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  BarChart2,
  Settings,
  CalendarClock,
  Construction,
  ChevronRight,
} from 'lucide-react';

// Config for each unbuilt page
const PAGE_META: Record<string, {
  icon: React.ReactElement;
  title: string;
  description: string;
  phase: string;
  eta: string;
  features: string[];
}> = {
  '/tables': {
    icon: <LayoutGrid className="w-10 h-10" />,
    title: 'Table Management',
    description: 'Visual floor plan with live table status, session management, and guest tracking.',
    phase: 'Phase 3',
    eta: 'Coming Next',
    features: ['Interactive floor plan', 'Open / close table sessions', 'Guest count tracking', 'Table status — Available, Occupied, Reserved'],
  },
  '/staff': {
    icon: <Users className="w-10 h-10" />,
    title: 'Staff Management',
    description: 'Manage your team — add staff, assign roles, track shifts and performance.',
    phase: 'Phase 5',
    eta: 'Coming Soon',
    features: ['Add & manage staff members', 'Role assignment', 'Shift scheduling', 'Performance reports'],
  },
  '/analytics': {
    icon: <BarChart2 className="w-10 h-10" />,
    title: 'Analytics & Reports',
    description: 'Full business intelligence — sales trends, best sellers, peak hours, and revenue reports.',
    phase: 'Phase 6',
    eta: 'Coming Soon',
    features: ['Daily / weekly / monthly revenue', 'Best selling items', 'Peak hours heatmap', 'Table turnover rate'],
  },
  '/settings': {
    icon: <Settings className="w-10 h-10" />,
    title: 'Settings',
    description: 'Configure your restaurant profile, tax rates, receipt templates, and more.',
    phase: 'Phase 6',
    eta: 'Coming Soon',
    features: ['Restaurant profile & branding', 'Tax & GST configuration', 'Receipt & bill templates', 'Notification preferences'],
  },
  '/reservations': {
    icon: <CalendarClock className="w-10 h-10" />,
    title: 'Reservations',
    description: 'Manage advance bookings, walk-in waitlist, and guest contact details.',
    phase: 'Phase 4',
    eta: 'Coming Soon',
    features: ['Advance table booking', 'Walk-in waitlist', 'Guest contact management', 'SMS / email reminders'],
  },
};

const DEFAULT_META = {
  icon: <Construction className="w-10 h-10" />,
  title: 'Under Construction',
  description: 'This module is currently being built. Check back soon!',
  phase: 'Upcoming',
  eta: 'Coming Soon',
  features: [],
};

const ComingSoonPage = () => {
  const location = useLocation();
  const meta = PAGE_META[location.pathname] ?? DEFAULT_META;

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-8">
      {/* Card */}
      <div className="w-full max-w-xl bg-surface-card border border-border-default rounded-2xl shadow-card overflow-hidden">
        {/* Top accent bar */}
        <div className="h-1.5 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-primary bg-[length:200%_100%] animate-[shimmer_2s_infinite_linear]" />

        <div className="p-10 flex flex-col items-center text-center">
          {/* Icon */}
          <div className="w-20 h-20 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mb-6 text-brand-primary shadow-sm">
            {meta.icon}
          </div>

          {/* Phase badge */}
          <span className="mb-4 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-surface-elevated border border-border-default text-content-muted">
            {meta.phase} · {meta.eta}
          </span>

          <h1 className="text-2xl font-bold font-display text-content-primary mb-3">
            {meta.title}
          </h1>

          <p className="text-content-secondary text-sm leading-relaxed max-w-sm mb-8">
            {meta.description}
          </p>

          {/* Feature list */}
          {meta.features.length > 0 && (
            <div className="w-full bg-surface-bg rounded-xl border border-border-default p-5 text-left space-y-3">
              <p className="text-xs font-bold text-content-muted uppercase tracking-widest mb-4">
                What's planned
              </p>
              {meta.features.map((f, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-content-secondary">
                  <ChevronRight className="w-4 h-4 text-brand-primary shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-6 text-xs text-content-muted">
        Use the sidebar to navigate to available modules.
      </p>
    </div>
  );
};

export default ComingSoonPage;
