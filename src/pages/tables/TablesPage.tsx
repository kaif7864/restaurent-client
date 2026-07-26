import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableService, RestaurantTable } from '@/services/table.service';
import { Plus, Users, Utensils, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import toast from 'react-hot-toast';
import TableModal from '@/components/modals/TableModal';
import AddTableModal from '@/components/modals/AddTableModal';
import { FloorPlanSkeleton } from '@/components/ui/Skeleton';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

const STATUS_COLORS = {
  available: 'bg-status-success-bg border-status-success/30 text-status-success',
  occupied: 'bg-status-error-bg border-status-error/30 text-status-error',
  reserved: 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary',
  payment_pending: 'bg-status-warning-bg border-status-warning/30 text-status-warning',
  needs_cleaning: 'bg-status-error-bg border-status-error/30 text-status-error',
  cleaning: 'bg-status-info-bg border-status-info/30 text-status-info',
};

const TablesPage = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const roles = user?.roles || [];
  const isOwner = roles.includes('owner');
  const isManager = isOwner || roles.includes('manager');
  const isBusserOnly = roles.length === 1 && roles.includes('busser');
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [tableToDelete, setTableToDelete] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'grid' | 'canvas'>('grid');

  const { data: allTables = [], isLoading, error } = useQuery({
    queryKey: ['tables'],
    queryFn: tableService.getTables,
  });

  const filteredByBusser = isBusserOnly
    ? allTables.filter((t: RestaurantTable) => t.status === 'needs_cleaning' || t.status === 'cleaning')
    : allTables;

  const tables = filteredByBusser.filter((t: RestaurantTable) => t.capacity >= minCapacity);

  const updateTableMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<RestaurantTable> }) => tableService.updateTable(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table updated');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update table'),
  });

  const createTableMutation = useMutation({
    mutationFn: tableService.createTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table added');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to add table'),
  });

  const deleteTableMutation = useMutation({
    mutationFn: tableService.deleteTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      toast.success('Table deleted');
      setTableToDelete(null);
      setSelectedTable(null);
    },
    onError: (err: any) => {
      console.error('Table delete error:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to delete table';
      setDeleteError(msg);
    },
  });

  const handleAddTable = (name: string, capacity: number) => {
    return createTableMutation.mutateAsync({ name, capacity, status: 'available' });
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    updateTableMutation.mutate({ id, data: { status: newStatus as any } });
  };

  const handleDeleteTable = (id: string) => {
    setTableToDelete(id);
  };

  const confirmDeleteTable = () => {
    if (tableToDelete) {
      deleteTableMutation.mutate(tableToDelete);
      setTableToDelete(null);
      setSelectedTable(null);
    }
  };

  return (
    <div className="h-full flex flex-col p-6 space-y-6 overflow-hidden">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-content-primary">Floor Plan & Tables</h1>
          <p className="text-sm text-content-secondary mt-1">Manage seating arrangements and table status</p>
        </div>
        
        <div className="flex gap-3 items-center">
          <div className="flex bg-surface-card p-1 rounded-xl border border-border-default shadow-sm">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid' ? 'bg-brand-primary text-white shadow-sm' : 'text-content-secondary hover:text-content-primary'
              }`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('canvas')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'canvas' ? 'bg-brand-primary text-white shadow-sm' : 'text-content-secondary hover:text-content-primary'
              }`}
            >
              Floor Canvas
            </button>
          </div>

          {isOwner && (
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors font-medium shadow-sm"
            >
              <Plus className="w-5 h-5" />
              Add Table
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-surface-card rounded-xl border border-border-default shadow-sm">
        <div className="flex flex-wrap gap-4 items-center">
          {Object.entries(STATUS_COLORS).map(([status, colorClass]) => (
            <div key={status} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded-full border ${colorClass}`} />
              <span className="text-sm font-medium text-content-secondary capitalize">{status.replace('_', ' ')}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-content-secondary">Capacity:</span>
          <select 
            value={minCapacity}
            onChange={(e) => setMinCapacity(Number(e.target.value))}
            className="bg-surface-elevated text-sm font-semibold text-content-primary border border-border-default rounded-lg px-3 py-1.5 outline-none cursor-pointer"
          >
            <option value={0}>All Tables</option>
            <option value={2}>≥ 2 Guests</option>
            <option value={4}>≥ 4 Guests</option>
            <option value={6}>≥ 6 Guests</option>
          </select>
        </div>
      </div>

      {/* Floor Plan Grid */}
      <div className="flex-1 bg-surface-bg/50 rounded-2xl border border-border-default p-6 overflow-y-auto custom-scrollbar">
        {viewMode === 'canvas' ? (
          <div className="relative w-full h-[500px] bg-surface-card border-2 border-dashed border-border-default rounded-2xl overflow-hidden p-6">
            <div className="absolute top-3 left-3 text-xs font-bold text-content-muted uppercase tracking-wider">
              Interactive Restaurant Layout Map
            </div>
            <div className="w-full h-full flex flex-wrap gap-8 items-center justify-center p-8">
              {tables.map((table: RestaurantTable, i: number) => (
                <div
                  key={table.id}
                  onClick={() => setSelectedTable(table)}
                  className={`
                    w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform
                    ${STATUS_COLORS[table.status as keyof typeof STATUS_COLORS]}
                  `}
                >
                  <span className="font-black text-lg text-content-primary">{table.name}</span>
                  <span className="text-[10px] font-bold uppercase">{table.status.replace('_', ' ')}</span>
                  <span className="text-[10px] font-semibold text-content-muted mt-0.5">Cap: {table.capacity}</span>
                </div>
              ))}
            </div>
          </div>
        ) : isLoading ? (
          <FloorPlanSkeleton />
        ) : error ? (
          <div className="flex items-center justify-center h-full text-status-error font-medium">
            Failed to load tables. Please refresh.
          </div>
        ) : tables.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-content-muted border-2 border-dashed border-border-default rounded-2xl p-12">
            <AlertCircle className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium text-content-primary">No tables added yet</p>
            {isOwner && <p className="text-sm mt-1">Click 'Add Table' to build your floor plan.</p>}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {tables.map((table: RestaurantTable) => (
                <div 
                  key={table.id}
                  onClick={() => setSelectedTable(table)}
                  className={`
                    group relative flex flex-col items-center justify-center p-6 rounded-2xl
                    border-2 transition-all duration-300 shadow-sm
                    cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-95
                    ${STATUS_COLORS[table.status as keyof typeof STATUS_COLORS]}
                  `}
                >
                  <div className="absolute top-3 right-3 flex items-center gap-1 opacity-70">
                    <Users className="w-4 h-4" />
                    <span className="text-xs font-bold">{table.capacity}</span>
                  </div>
                  
                  <div className="w-16 h-16 bg-surface-bg rounded-full flex items-center justify-center mb-3 shadow-inner border border-border-default/50 pointer-events-none">
                    <Utensils className="w-7 h-7 opacity-70" />
                  </div>
                  
                  <h3 className="text-xl font-bold font-display tracking-tight pointer-events-none">{table.name}</h3>
                  <p className="text-xs font-medium uppercase tracking-wider mt-1 opacity-80 pointer-events-none">{table.status}</p>

                  {/* Status Update Overlay hint */}
                  <div className="absolute inset-0 bg-surface-card/90 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                    <div className="flex flex-col items-center text-content-primary">
                      <RefreshCw className="w-6 h-6 mb-2" />
                      <span className="text-sm font-medium">Change Status</span>
                    </div>
                  </div>
                </div>
            ))}
          </div>
        )}
      </div>
      
      <TableModal 
        isOpen={!!selectedTable} 
        onClose={() => setSelectedTable(null)} 
        table={selectedTable}
        onUpdateStatus={handleStatusChange}
        onDeleteTable={handleDeleteTable}
        isManager={isManager}
        isOwner={isOwner}
      />
      
      <AddTableModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddTable}
      />

      <Modal isOpen={!!tableToDelete} onClose={() => setTableToDelete(null)} title="Delete Table">
        <div className="p-4 space-y-4">
          <p className="text-content-secondary">Are you sure you want to delete this table? This action cannot be undone.</p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="ghost" onClick={() => setTableToDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDeleteTable}>Delete</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteError} onClose={() => setDeleteError(null)} title="Action Blocked">
        <div className="p-4 space-y-4">
          <p className="text-content-secondary">{deleteError}</p>
          <div className="flex justify-end mt-4">
            <Button variant="secondary" onClick={() => setDeleteError(null)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TablesPage;
