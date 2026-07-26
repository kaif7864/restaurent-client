import React, { useState } from 'react';
import { StickyNote, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const TYPE_STYLE: Record<string, string> = {
  high:    'border-l-status-error bg-status-error-bg',
  medium:  'border-l-status-warning bg-status-warning-bg',
  low:     'border-l-status-info bg-status-info-bg',
};

const KitchenNotesPage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNote, setNewNote] = useState({ title: '', content: '', priority: 'medium' });

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['kitchen-notes'],
    queryFn: async () => {
      const res = await api.get('/kitchen/notes');
      return res.data.data;
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => api.post('/kitchen/notes', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen-notes'] });
      toast.success('Note added');
      setIsModalOpen(false);
      setNewNote({ title: '', content: '', priority: 'medium' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/kitchen/notes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen-notes'] });
      toast.success('Note deleted');
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(newNote);
  };
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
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
        <button 
          onClick={() => setIsModalOpen(true)}
          className="ui-button ui-button-md bg-brand-primary text-white"
        >
          <Plus className="w-5 h-5 mr-1" /> Add Note
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
        {isLoading && [1, 2, 3, 4].map((n) => (
          <div key={n} className="bg-surface-card p-4 rounded-xl border border-border-default space-y-3 animate-pulse">
            <div className="flex justify-between items-start">
              <div className="h-5 bg-surface-input rounded w-1/2" />
              <div className="h-3 bg-surface-input rounded w-1/4" />
            </div>
            <div className="h-4 bg-surface-input rounded w-3/4" />
            <div className="h-3 bg-surface-input rounded w-1/3" />
          </div>
        ))}
        {notes.length === 0 && !isLoading && <div className="text-content-muted col-span-full">No notes found. Add one above.</div>}
        {notes.map((note: any) => (
          <Card
            key={note.id}
            noPadding
            className={`border-l-4 ${TYPE_STYLE[note.priority] || ''} p-4 space-y-2 relative group`}
          >
            <div className="flex justify-between items-start pr-6">
              <p className="font-bold text-content-primary">{note.title}</p>
              <span className="text-xs text-content-muted font-medium">
                {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">{note.content}</p>
            {note.createdBy && (
              <p className="text-xs text-brand-primary font-semibold mt-2">— {note.createdBy}</p>
            )}
            <button 
              onClick={() => deleteMutation.mutate(note.id)}
              className="absolute top-2 right-2 p-1 text-content-muted opacity-0 group-hover:opacity-100 hover:text-status-error hover:bg-status-error-bg rounded transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Kitchen Note">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-sm font-semibold mb-1 block">Title</label>
            <input type="text" className="ui-input w-full" value={newNote.title} onChange={e => setNewNote(prev => ({ ...prev, title: e.target.value }))} required />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1 block">Content</label>
            <textarea className="ui-input w-full min-h-[100px]" value={newNote.content} onChange={e => setNewNote(prev => ({ ...prev, content: e.target.value }))} required />
          </div>
          <div>
            <label className="text-sm font-semibold mb-1 block">Priority</label>
            <select className="ui-input w-full" value={newNote.priority} onChange={e => setNewNote(prev => ({ ...prev, priority: e.target.value }))}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High (Alert)</option>
            </select>
          </div>
          <button type="submit" className="ui-button ui-button-md bg-brand-primary text-white w-full" disabled={saveMutation.isPending}>
            Save Note
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default KitchenNotesPage;
