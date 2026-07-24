import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X, ArrowRightLeft } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface TransferTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  currentTableName: string;
}

const TransferTableModal: React.FC<TransferTableModalProps> = ({ isOpen, onClose, sessionId, currentTableName }) => {
  const queryClient = useQueryClient();
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  // Fetch available tables
  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: async () => {
      const res = await api.get('/tables');
      return res.data.data;
    },
    enabled: isOpen
  });

  const availableTables = tables.filter((t: any) => t.status === 'available');

  const transferMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTableId) return;
      return api.post(`/sessions/${sessionId}/transfer`, { newTableId: selectedTableId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table transferred successfully!');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to transfer table');
    }
  });

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-card w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-border-default animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border-default bg-surface-elevated">
          <h2 className="text-lg font-bold font-display text-content-primary flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-brand-primary" />
            Transfer Table
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-content-secondary hover:text-content-primary hover:bg-surface-bg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-content-secondary text-center">
            Moving session from <span className="font-bold text-content-primary">{currentTableName}</span> to a new table.
          </p>

          <div className="grid grid-cols-3 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar p-1">
            {isLoading ? (
              <p className="col-span-3 text-center text-content-muted text-sm py-4">Loading tables...</p>
            ) : availableTables.length === 0 ? (
              <p className="col-span-3 text-center text-status-warning text-sm py-4 font-medium">No available tables found.</p>
            ) : (
              availableTables.map((table: any) => (
                <button
                  key={table.id}
                  onClick={() => setSelectedTableId(table.id)}
                  className={`py-3 px-2 rounded-xl text-sm font-bold border-2 transition-all flex flex-col items-center justify-center
                    ${selectedTableId === table.id 
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary shadow-sm scale-105' 
                      : 'border-border-default bg-surface-input text-content-secondary hover:border-content-muted'
                    }`}
                >
                  <span className="text-lg">{table.name}</span>
                  <span className="text-[10px] font-medium uppercase mt-1 opacity-80">{table.capacity} seats</span>
                </button>
              ))
            )}
          </div>

          <div className="pt-4 border-t border-border-default mt-2">
            <button
              onClick={() => transferMutation.mutate()}
              disabled={!selectedTableId || transferMutation.isPending}
              className="w-full flex items-center justify-center gap-2 py-3 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-all shadow-md font-bold disabled:opacity-50"
            >
              {transferMutation.isPending ? 'Transferring...' : 'Confirm Transfer'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TransferTableModal;
