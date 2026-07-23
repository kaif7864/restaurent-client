import React from 'react';
import { StickyNote } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const MOCK_NOTES = [
  {
    id: '1',
    title: 'Today\'s Special',
    body: 'Grilled Salmon with lemon butter sauce — garnish with fresh dill. Limited to 20 portions.',
    type: 'special',
    time: '7:00 AM',
  },
  {
    id: '2',
    title: 'Allergen Alert',
    body: 'Table 4 has peanut allergy. Double-check all dishes. No cross-contamination.',
    type: 'alert',
    time: '8:30 AM',
  },
  {
    id: '3',
    title: 'Prep Reminder',
    body: 'Marinate the chicken for dinner service by 2 PM. Use the new spice mix from storage.',
    type: 'reminder',
    time: '9:00 AM',
  },
  {
    id: '4',
    title: 'Stock Note',
    body: 'Tomatoes running low — manager informed. Use canned tomatoes for pasta sauce today.',
    type: 'stock',
    time: '10:15 AM',
  },
];

const TYPE_STYLE: Record<string, string> = {
  special:  'border-l-brand-primary bg-brand-primary/5',
  alert:    'border-l-status-error bg-status-error-bg',
  reminder: 'border-l-status-warning bg-status-warning-bg',
  stock:    'border-l-status-info bg-status-info-bg',
};

const KitchenNotesPage = () => {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
          <div className="p-2 bg-brand-primary/10 rounded-xl">
            <StickyNote className="w-6 h-6 text-brand-primary" />
          </div>
          Kitchen Notes
        </h1>
        <p className="text-content-secondary text-sm mt-1 font-medium">
          Chef notes, reminders, and shift instructions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
        {MOCK_NOTES.map(note => (
          <Card
            key={note.id}
            noPadding
            className={`border-l-4 ${TYPE_STYLE[note.type] || ''} p-4 space-y-2`}
          >
            <div className="flex justify-between items-start">
              <p className="font-bold text-content-primary">{note.title}</p>
              <span className="text-xs text-content-muted font-medium">{note.time}</span>
            </div>
            <p className="text-sm text-content-secondary leading-relaxed">{note.body}</p>
          </Card>
        ))}
      </div>

      <p className="text-xs text-content-muted text-center pt-4">
        ⚠️ This is showing sample data. A notes management API will be connected in the next phase.
      </p>
    </div>
  );
};

export default KitchenNotesPage;
