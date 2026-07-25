import React from 'react';
import Modal from '@/components/ui/Modal';
import { Printer } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';

interface PrintBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: any; // Using any for now, can be typed properly
  table: any;
  orderType: string;
}

const PrintBillModal: React.FC<PrintBillModalProps> = ({ isOpen, onClose, bill, table, orderType }) => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const restaurantName = useSettingsStore(state => state.settings?.name || 'Savory');
  const receiptFooter = useSettingsStore(state => state.settings?.receiptFooter || 'Thank you for dining with us!');

  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount).toFixed(2)}`;

  const handlePrint = () => {
    window.print();
  };

  if (!bill) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Receipt Preview">
      <div className="flex flex-col h-full max-h-[80vh]">
        {/* Scrollable Receipt Area */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-surface-bg flex justify-center">
          
          {/* Actual Receipt - Styling for thermal printer width roughly */}
          <div className="w-[350px] bg-white text-black p-6 rounded-lg shadow-sm font-mono text-sm leading-relaxed" id="printable-receipt">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold uppercase">{restaurantName}</h2>
              <p className="text-xs text-gray-500 mt-1">Receipt / Bill</p>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4 text-xs space-y-1">
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(bill.createdAt || new Date()).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Bill #:</span>
                <span>{bill.id?.slice(0, 8).toUpperCase() || 'NEW'}</span>
              </div>
              <div className="flex justify-between">
                <span>Type:</span>
                <span className="uppercase">{orderType?.replace('_', ' ') || 'DINE IN'}</span>
              </div>
              {table && (
                <div className="flex justify-between font-bold">
                  <span>Table:</span>
                  <span>{table.name}</span>
                </div>
              )}
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4">
              <div className="flex justify-between font-bold mb-2 text-xs">
                <span>ITEM</span>
                <span>TOTAL</span>
              </div>
              <div className="space-y-2">
                {/* Assuming we pass aggregated items or just map through session orders */}
                {bill.items?.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="pr-4">{item.quantity}x {item.menuItem?.name || item.name}</span>
                    <span>{formatCurrency(item.totalPrice)}</span>
                  </div>
                ))}
                {!bill.items && <div className="text-center italic text-xs text-gray-500">Items combined in bill</div>}
              </div>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4 space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(bill.subtotal)}</span>
              </div>
              {Number(bill.discountTotal) > 0 && (
                <div className="flex justify-between">
                  <span>Discount:</span>
                  <span>-{formatCurrency(bill.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax:</span>
                <span>{formatCurrency(bill.taxTotal)}</span>
              </div>
              {Number(bill.tipTotal) > 0 && (
                <div className="flex justify-between">
                  <span>Tip:</span>
                  <span>{formatCurrency(bill.tipTotal)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm pt-2 mt-2 border-t border-gray-300">
                <span>TOTAL:</span>
                <span>{formatCurrency(bill.total)}</span>
              </div>
            </div>

            <div className="text-center mt-6 text-xs text-gray-600">
              <p className="whitespace-pre-wrap">{receiptFooter}</p>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border-default bg-surface-card flex justify-end gap-3 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-surface-bg text-content-primary border border-border-default rounded-lg hover:bg-surface-elevated transition-colors font-bold"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors font-bold flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Print Bill
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PrintBillModal;
