import React from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, CheckCircle } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';

interface CustomerReceiptViewProps {
  receiptOrder: any;
  customerSession: { name: string; phone: string; token: string };
  tableId: string;
  onLogout: () => void;
}

export const CustomerReceiptView: React.FC<CustomerReceiptViewProps> = ({
  receiptOrder,
  customerSession,
  tableId,
  onLogout,
}) => {
  const handleDownloadReceipt = async () => {
    const element = document.getElementById('receipt-to-download');
    if (!element) return;

    const toastModule = await import('react-hot-toast');
    const toast = toastModule.default;
    const toastId = toast.loading('Generating Receipt...');
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, (canvas.height * 80) / canvas.width],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, 80, (canvas.height * 80) / canvas.width);
      pdf.save(`Receipt_${receiptOrder.id.slice(0, 8).toUpperCase()}.pdf`);
      toast.success('Receipt Downloaded!', { id: toastId });
    } catch (err) {
      toast.error('Failed to download receipt', { id: toastId });
    }
  };

  return (
    <div className="min-h-screen bg-black/60 flex items-center justify-center p-4">
      <div className="bg-surface-bg w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-status-success text-white p-5 text-center shrink-0">
          <h1 className="text-xl font-display font-bold flex items-center justify-center gap-2">
            <CheckCircle className="w-6 h-6" /> Payment Successful!
          </h1>
        </div>

        <div className="flex-1 p-6 flex flex-col items-center overflow-y-auto w-full">
          <style>{`
            @media print {
              @page { size: 80mm auto; margin: 0; }
              body { margin: 0; padding: 0; background: white; }
              .print-receipt-container {
                width: 100% !important; margin: 0 !important;
                padding: 4mm !important; box-shadow: none !important;
                position: absolute; left: 0; top: 0;
              }
            }
          `}</style>

          <div
            id="receipt-to-download"
            className="w-full bg-white text-black p-6 rounded-none shadow-none font-mono text-xs leading-relaxed border-t-8 border-status-success relative print:w-full print:border-none print-receipt-container"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white rounded-full p-1 print:hidden">
              <CheckCircle className="w-5 h-5 text-status-success" />
            </div>

            <div className="text-center mb-6 pt-2">
              <h2 className="text-xl font-bold uppercase mb-1">{APP_CONFIG.name}</h2>
              <p className="text-gray-500 whitespace-pre-line text-[10px]">{APP_CONFIG.tagline}</p>
              <p className="text-gray-500 mt-2 text-[10px]">GSTIN: 22AAAAA0000A1Z5</p>
              <p className="text-gray-500 text-[10px]">FSSAI: 10019011000000</p>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4 space-y-1">
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(receiptOrder.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
              <div className="flex justify-between">
                <span>Invoice No:</span>
                <span>#{receiptOrder.orderNumber || receiptOrder.id.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{customerSession.name} ({customerSession.phone})</span>
              </div>
              <div className="flex justify-between font-bold mt-2">
                <span>Table:</span>
                <span>{tableId}</span>
              </div>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4">
              <div className="flex justify-between font-bold mb-2 border-b border-gray-300 pb-2 text-[10px] uppercase">
                <span>Item</span>
                <span>Amount</span>
              </div>
              <div className="space-y-2">
                {receiptOrder.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="pr-4">{item.quantity}x {item.item.name}</span>
                    <span>₹{Number(item.totalPrice).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-4 mb-4 space-y-1">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{Number(receiptOrder.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST (2.5%):</span>
                <span>₹{(Number(receiptOrder.taxTotal) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (2.5%):</span>
                <span>₹{(Number(receiptOrder.taxTotal) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-2 mt-2 border-t border-gray-300">
                <span>GRAND TOTAL:</span>
                <span>₹{Number(receiptOrder.total).toFixed(2)}</span>
              </div>
            </div>

            <div className="text-center mb-4 print:hidden">
              <span className="bg-status-success text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Paid Online
              </span>
            </div>

            <div className="hidden print:block text-center mb-4">
              <span className="font-bold text-sm uppercase">-- PAID ONLINE --</span>
            </div>

            <div className="text-center mt-6 text-gray-600">
              <p>Thank you for dining with us!</p>
              <p className="mt-1 text-[10px]">Visit us again</p>
            </div>
          </div>

          <button
            onClick={handleDownloadReceipt}
            className="mt-6 w-full py-3.5 bg-brand-primary text-white rounded-xl font-bold shadow-sm hover:bg-brand-secondary transition-colors print:hidden flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" /> Download Receipt
          </button>

          <button
            onClick={onLogout}
            className="mt-3 w-full py-3.5 bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-sm hover:bg-surface-input transition-colors print:hidden"
          >
            Leave Table (Logout)
          </button>
        </div>
      </div>
    </div>
  );
};
