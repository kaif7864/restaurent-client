import React from 'react';
import Modal from '@/components/ui/Modal';
import { Printer, Download, CheckCircle } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { APP_CONFIG } from '@/config/app.config';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';

interface PrintBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill?: any;
  session?: any;
  directOrder?: any;
  allActiveOrders?: any[];
  table?: any;
  orderType?: string;
}

const PrintBillModal: React.FC<PrintBillModalProps> = ({ 
  isOpen, 
  onClose, 
  bill, 
  session, 
  directOrder, 
  allActiveOrders,
  table, 
  orderType 
}) => {
  const getCurrencySymbol = useSettingsStore(state => state.getCurrencySymbol);
  const restaurantName = useSettingsStore(state => state.settings?.name || APP_CONFIG.name);
  const tagline = useSettingsStore(state => (state.settings as any)?.tagline || APP_CONFIG.tagline);
  const receiptFooter = useSettingsStore(state => state.settings?.receiptFooter || 'Thank you for dining with us!\nVisit us again');

  const formatCurrency = (amount: number) => `${getCurrencySymbol()}${Number(amount || 0).toFixed(2)}`;

  // Extract items from any available source
  const allItems: any[] = [];

  const extractItemsFromOrders = (ordersList: any[]) => {
    if (!Array.isArray(ordersList)) return;
    ordersList.forEach((o: any) => {
      if (Array.isArray(o?.items)) {
        o.items.forEach((i: any) => allItems.push(i));
      }
    });
  };

  if (session?.orders && Array.isArray(session.orders) && session.orders.length > 0) {
    extractItemsFromOrders(session.orders);
  } else if (bill?.session?.orders && Array.isArray(bill.session.orders)) {
    extractItemsFromOrders(bill.session.orders);
  } else if (bill?.orders && Array.isArray(bill.orders)) {
    extractItemsFromOrders(bill.orders);
  } else if (bill?.items && Array.isArray(bill.items)) {
    bill.items.forEach((i: any) => allItems.push(i));
  } else if (directOrder?.items && Array.isArray(directOrder.items)) {
    directOrder.items.forEach((i: any) => allItems.push(i));
  }

  // Fallback: If allItems is empty, match from allActiveOrders
  if (allItems.length === 0 && Array.isArray(allActiveOrders)) {
    const sId = session?.id || bill?.sessionId;
    const tId = table?.id || session?.tableId;
    const matching = allActiveOrders.filter(o => 
      (sId && o.sessionId === sId) || 
      (tId && o.tableId === tId) ||
      (directOrder?.id && o.id === directOrder.id)
    );
    extractItemsFromOrders(matching);
  }

  const orders = session?.orders || (directOrder ? [directOrder] : []);

  const subtotal = Number(bill?.subtotal || orders.reduce((sum: number, o: any) => sum + Number(o.subtotal || 0), 0) || (allItems.reduce((sum: number, i: any) => sum + Number(i.totalPrice || i.price || 0), 0)) || 0);
  const taxTotal = Number(bill?.taxTotal || orders.reduce((sum: number, o: any) => sum + Number(o.taxTotal || 0), 0) || (subtotal * 0.05));
  const cgst = taxTotal / 2;
  const sgst = taxTotal / 2;
  const grandTotal = Number(bill?.total || (subtotal + taxTotal) || 0);

  const invoiceNo = `#${(bill?.id || directOrder?.id || session?.id || 'BILL').slice(0, 8).toUpperCase()}`;
  const tableName = table?.name ? `T-${table.name.replace(/^T-?/i, '')}` : (session?.table?.name ? `T-${session.table.name.replace(/^T-?/i, '')}` : 'Direct POS');
  const customerName = session?.customerName || directOrder?.customerName || 'Guest';
  const customerPhone = session?.customerPhone || directOrder?.customerPhone || '';

  const isPaid = bill?.status === 'paid' || directOrder?.status === 'paid';
  const paymentMethod = (bill?.payments?.[0]?.method || (directOrder?.metadata as any)?.paymentMethod || 'cash').toUpperCase();

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('printable-receipt-card');
    if (!element) return;

    const toastId = toast.loading('Generating Official Receipt...');
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, (canvas.height * 80) / canvas.width],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, 80, (canvas.height * 80) / canvas.width);
      pdf.save(`Receipt_${invoiceNo.replace('#', '')}.pdf`);
      toast.success('Official Receipt Downloaded!', { id: toastId });
    } catch (err) {
      toast.error('Failed to download receipt PDF', { id: toastId });
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official Customer Receipt">
      <div className="flex flex-col gap-4">
        
        <style>{`
          @media print {
            @page { size: 80mm auto; margin: 0; }
            body { margin: 0; padding: 0; background: white; }
            .printable-receipt-card {
              width: 100% !important; margin: 0 !important;
              padding: 4mm !important; box-shadow: none !important;
              position: absolute; left: 0; top: 0; border: none !important;
            }
          }
        `}</style>

        {/* Single Scroll Thermal Receipt Paper Container */}
        <div className="bg-surface-bg/80 p-3 rounded-xl flex justify-center max-h-[60vh] overflow-y-auto custom-scrollbar border border-border-default">
          
          <div 
            id="printable-receipt-card"
            className="w-full max-w-[320px] bg-white text-black p-5 font-mono text-xs leading-relaxed border-t-4 border-status-success relative printable-receipt-card shrink-0 my-1"
          >
            {/* Top Checkmark Circle */}
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-status-success-bg text-status-success mb-2 print:hidden">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black tracking-wider uppercase mb-0.5">{restaurantName}</h2>
              <p className="text-gray-500 text-[10px] tracking-wide">{tagline}</p>
              <div className="mt-1 text-gray-500 text-[10px] space-y-0.5 font-sans">
                <p>GSTIN: 22AAAAA0000A1Z5</p>
                <p>FSSAI: 10019011000000</p>
              </div>
            </div>

            {/* Invoice Info */}
            <div className="border-b border-dashed border-gray-400 pb-3 mb-3 space-y-1">
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(bill?.createdAt || session?.openedAt || new Date()).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
              <div className="flex justify-between">
                <span>Invoice No:</span>
                <span className="font-bold">{invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{customerName} {customerPhone ? `(${customerPhone})` : ''}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-gray-200 mt-1">
                <span>Table:</span>
                <span>{tableName}</span>
              </div>
            </div>

            {/* Itemized Stream */}
            <div className="border-b border-dashed border-gray-400 pb-3 mb-3">
              <div className="flex justify-between font-bold mb-2 border-b border-gray-300 pb-1 text-[11px] uppercase">
                <span>ITEM</span>
                <span>AMOUNT</span>
              </div>
              <div className="space-y-1.5">
                {allItems.length > 0 ? (
                  allItems.map((item: any, idx: number) => {
                    const itemName = item.item?.name || item.menuItem?.name || item.name || item.title || 'Menu Item';
                    const itemQty = item.quantity || item.qty || 1;
                    const itemPrice = Number(item.totalPrice || item.price || (item.unitPrice ? item.unitPrice * itemQty : 0));
                    return (
                      <div key={item.id || idx} className="flex justify-between text-xs">
                        <span className="pr-4">{itemQty}x {itemName}</span>
                        <span>{formatCurrency(itemPrice)}</span>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center italic text-xs text-gray-400 py-2">Standard Meal Orders</div>
                )}
              </div>
            </div>

            {/* Totals & Tax Split */}
            <div className="border-b border-dashed border-gray-400 pb-3 mb-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>CGST (2.5%):</span>
                <span>{formatCurrency(cgst)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>SGST (2.5%):</span>
                <span>{formatCurrency(sgst)}</span>
              </div>
              <div className="flex justify-between font-black text-sm pt-1.5 mt-1.5 border-t-2 border-gray-900">
                <span>GRAND TOTAL:</span>
                <span className="text-base">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            {/* Paid Pill Badge */}
            <div className="text-center my-3">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-black tracking-widest uppercase border ${
                isPaid ? 'bg-status-success-bg text-status-success border-status-success/30' : 'bg-status-warning-bg text-status-warning border-status-warning/30'
              }`}>
                {isPaid ? `PAID ${paymentMethod}` : 'UNPAID BILL'}
              </span>
            </div>

            {/* Footer */}
            <div className="text-center mt-3 text-[11px] text-gray-600 space-y-1">
              <p className="whitespace-pre-line">{receiptFooter}</p>
            </div>

          </div>

        </div>

        {/* Footer Action Buttons */}
        <div className="pt-2 flex justify-end gap-2.5 print:hidden border-t border-border-default">
          <button
            onClick={onClose}
            className="px-3.5 py-2 bg-surface-bg text-content-primary border border-border-default rounded-xl hover:bg-surface-elevated transition-colors font-bold text-xs"
          >
            Close
          </button>
          <button
            onClick={handleDownloadPDF}
            className="px-3.5 py-2 bg-surface-card text-brand-primary border border-brand-primary/30 rounded-xl hover:bg-brand-primary/10 transition-colors font-bold text-xs flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 bg-brand-primary text-white rounded-xl hover:bg-brand-secondary transition-colors font-bold text-xs flex items-center gap-1.5 shadow-md"
          >
            <Printer className="w-3.5 h-3.5" /> Print Receipt
          </button>
        </div>

      </div>
    </Modal>
  );
};

export default PrintBillModal;
