import React from 'react';
import ReactDOM from 'react-dom';
import { X, UtensilsCrossed } from 'lucide-react';
import { RestaurantTable } from '@/services/table.service';
import { useNavigate } from 'react-router-dom';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { QRCodeCanvas } from 'qrcode.react';

interface TableModalProps {
  isOpen: boolean;
  onClose: () => void;
  table: RestaurantTable | null;
  onUpdateStatus: (id: string, status: string) => void;
  onDeleteTable?: (id: string) => void;
  isManager?: boolean;
  isOwner?: boolean;
}

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available', color: 'bg-status-success text-white' },
  { value: 'occupied', label: 'Occupied', color: 'bg-status-error text-white' },
  { value: 'reserved', label: 'Reserved', color: 'bg-brand-primary text-white' },
  { value: 'payment_pending', label: 'Payment Pending', color: 'bg-status-warning text-white' },
  { value: 'needs_cleaning', label: 'Needs Cleaning', color: 'bg-status-error text-white' },
  { value: 'cleaning', label: 'Cleaning', color: 'bg-status-info text-white' },
];

const TableModal: React.FC<TableModalProps> = ({ isOpen, onClose, table, onUpdateStatus, onDeleteTable, isManager, isOwner }) => {
  const navigate = useNavigate();
  const [isOpeningSession, setIsOpeningSession] = React.useState(false);

  const handleSeatGuests = async () => {
    if (!table) return;
    setIsOpeningSession(true);
    try {
      const res = await api.post('/sessions', {
        tableId: table.id,
        guestCount: 2 // Or prompt for it
      });
      toast.success('Table Session started');
      navigate(`/pos?tableId=${table.id}&tableName=${encodeURIComponent(table.name)}&sessionId=${res.data.data.id}`);
    } catch (err) {
      toast.error('Failed to open session');
    } finally {
      setIsOpeningSession(false);
      onClose();
    }
  };

  if (!isOpen || !table) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-card w-full max-w-sm rounded-2xl shadow-xl overflow-hidden border border-border-default animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 border-b border-border-default bg-surface-elevated shrink-0">
          <h2 className="text-lg font-bold font-display text-content-primary">
            Table: {table.name}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-content-secondary hover:text-content-primary hover:bg-surface-bg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          <div className="text-center pb-2 shrink-0">
            <p className="text-sm text-content-secondary">Current Capacity: <span className="font-bold text-content-primary">{table.capacity}</span></p>
            <p className="text-sm text-content-secondary">Current Status: <span className="font-bold uppercase text-content-primary">{table.status}</span></p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-content-primary">Update Status</h3>
            <div className="grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status.value}
                  onClick={() => {
                    onUpdateStatus(table.id, status.value);
                    onClose();
                  }}
                  className={`
                    py-2 px-3 rounded-lg text-sm font-medium transition-all
                    ${table.status === status.value 
                      ? `${status.color} shadow-md scale-105` 
                      : 'bg-surface-input text-content-secondary hover:bg-surface-elevated'
                    }
                  `}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="pt-3 flex gap-2">
            {table.status === 'available' ? (
              <button
                onClick={handleSeatGuests}
                disabled={isOpeningSession}
                className="w-full flex items-center justify-center gap-2 py-3 bg-status-success text-white rounded-lg hover:bg-status-success/90 transition-all shadow-md font-medium"
              >
                <UtensilsCrossed className="w-5 h-5" />
                {isOpeningSession ? 'Opening...' : 'Seat Guests'}
              </button>
            ) : (
              <button
                onClick={() => {
                  onClose();
                  // For now, if occupied, we just send tableId. 
                  // Next we should fetch the active sessionId for this table before navigating.
                  navigate(`/pos?tableId=${table.id}&tableName=${encodeURIComponent(table.name)}`);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-all shadow-md font-medium"
              >
                <UtensilsCrossed className="w-5 h-5" />
                Take Order
              </button>
            )}
          </div>
          
            {isOwner && onDeleteTable && (
              <div className="pt-4 mt-4 border-t border-border-default text-center">
                <button 
                  onClick={() => {
                    onDeleteTable(table.id);
                    onClose();
                  }}
                  className="text-sm text-status-error hover:underline font-medium"
                >
                  Delete this Table
                </button>
              </div>
            )}
            
            {isManager && (
              <div className="pt-4 mt-4 border-t border-border-default">
                <h3 className="text-sm font-semibold text-content-primary mb-3 flex items-center gap-2">
                  Guest QR Code
                </h3>
                <div className="flex flex-col items-center gap-3 p-4 bg-white rounded-xl border border-border-default shadow-sm">
                  <QRCodeCanvas 
                    id={`qr-${table.id}`}
                    value={`${window.location.origin}/q?t=${table.id}`} 
                    size={130}
                    level={"H"}
                    includeMargin={true}
                  />
                  <div className="flex w-full gap-2 mt-2">
                    <button 
                      onClick={() => {
                        const canvas = document.getElementById(`qr-${table.id}`) as HTMLCanvasElement;
                        if(canvas) {
                          const url = canvas.toDataURL("image/png");
                          const link = document.createElement("a");
                          link.download = `Table-${table.name}-QR.png`;
                          link.href = url;
                          link.click();
                        }
                      }}
                      className="flex-1 py-2 bg-surface-elevated hover:bg-surface-bg border border-border-default text-content-primary rounded-lg text-sm font-semibold flex justify-center items-center gap-1 transition-colors"
                    >
                      Download
                    </button>
                    <button 
                      onClick={() => {
                        const canvas = document.getElementById(`qr-${table.id}`) as HTMLCanvasElement;
                        if(canvas) {
                          const win = window.open();
                          if(win) {
                            win.document.write(`
                              <html>
                                <head><title>Print QR Code</title></head>
                                <body style="text-align:center; font-family: sans-serif; padding-top: 50px;">
                                  <h1 style="font-size: 40px; margin-bottom: 20px;">Table ${table.name}</h1>
                                  <img src="${canvas.toDataURL()}" style="width: 300px; height: 300px;"/>
                                  <p style="font-size: 20px; color: #666; margin-top: 20px;">Scan to Order</p>
                                </body>
                              </html>
                            `);
                            win.document.close();
                            win.setTimeout(() => { win.print(); win.close(); }, 500);
                          }
                        }
                      }}
                      className="flex-1 py-2 bg-brand-primary text-white hover:bg-brand-secondary rounded-lg text-sm font-semibold flex justify-center items-center gap-1 transition-colors"
                    >
                      Print QR
                    </button>
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TableModal;
