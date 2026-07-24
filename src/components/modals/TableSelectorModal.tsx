import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';

interface TableSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (tableId: string, tableName: string) => void;
}

const TableSelectorModal: React.FC<TableSelectorModalProps> = ({ isOpen, onClose, onSelect }) => {
  const [search, setSearch] = useState('');

  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: async () => {
      const res = await api.get('/tables');
      return res.data.data;
    },
    enabled: isOpen
  });

  const filteredTables = tables.filter((t: any) => 
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-card w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border border-border-default animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border-default bg-surface-elevated">
          <h2 className="text-lg font-bold font-display text-content-primary">
            Select Table for Dine-In
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-content-secondary hover:text-content-primary hover:bg-surface-bg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-border-default bg-surface-bg">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-content-muted" />
            <input
              type="text"
              placeholder="Search table..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-input border border-border-strong rounded-xl text-sm focus:border-brand-primary outline-none"
            />
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-4 gap-3 max-h-[300px] overflow-y-auto custom-scrollbar p-1">
            {isLoading ? (
              <p className="col-span-4 text-center text-content-muted text-sm py-4">Loading tables...</p>
            ) : filteredTables.length === 0 ? (
              <p className="col-span-4 text-center text-status-warning text-sm py-4 font-medium">No tables found.</p>
            ) : (
              filteredTables.map((table: any) => (
                <button
                  key={table.id}
                  onClick={() => onSelect(table.id, table.name)}
                  className={`py-3 px-2 rounded-xl text-sm font-bold border-2 transition-all flex flex-col items-center justify-center ${
                    table.status === 'available' 
                      ? 'border-border-default bg-surface-input text-content-primary hover:border-brand-primary' 
                      : table.status === 'occupied'
                      ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                      : 'border-status-warning/50 bg-status-warning-bg text-status-warning'
                  }`}
                >
                  <span className="text-lg">{table.name}</span>
                  <span className="text-[9px] font-medium uppercase mt-1 opacity-80">{table.status}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TableSelectorModal;
