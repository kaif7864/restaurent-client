import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, CheckCircle, Star, MessageSquare, Send } from 'lucide-react';
import { APP_CONFIG } from '@/config/app.config';
import api from '@/services/api';
import toast from 'react-hot-toast';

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
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  const handleDownloadReceipt = async () => {
    const element = document.getElementById('receipt-to-download');
    if (!element) return;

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

  const handleSubmitFeedback = async () => {
    if (rating === 0) {
      toast.error('Please select a star rating');
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading('Submitting your feedback...');

    try {
      await api.post('/customer/feedback', {
        tableId,
        customerName: customerSession.name,
        customerPhone: customerSession.phone,
        rating,
        comment
      });

      toast.success('Thank you for your feedback!', { id: toastId });
      setFeedbackSubmitted(true);
    } catch (err: any) {
      console.error('Feedback error:', err);
      toast.error('Failed to submit feedback', { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPaidCash = receiptOrder.payments?.some((p: any) => p.method === 'cash') || (receiptOrder.status === 'paid' && !receiptOrder.linkId);

  return (
    <div className="min-h-screen bg-black/60 flex items-center justify-center p-4">
      <div className="bg-surface-bg w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-status-success text-white p-4 text-center shrink-0">
          <h1 className="text-xl font-display font-bold flex items-center justify-center gap-2">
            <CheckCircle className="w-6 h-6" /> Payment Successful!
          </h1>
        </div>

        <div className="flex-1 p-5 flex flex-col items-center overflow-y-auto w-full custom-scrollbar space-y-4">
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

          {/* Receipt Printable Card */}
          <div
            id="receipt-to-download"
            className="w-full bg-white text-black p-5 rounded-xl shadow-md font-mono text-xs leading-relaxed border-t-8 border-status-success relative print:w-full print:border-none print-receipt-container"
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white rounded-full p-1 print:hidden border border-status-success/30">
              <CheckCircle className="w-5 h-5 text-status-success" />
            </div>

            <div className="text-center mb-5 pt-2">
              <h2 className="text-xl font-bold uppercase mb-1">{APP_CONFIG.name}</h2>
              <p className="text-gray-500 whitespace-pre-line text-[10px]">{APP_CONFIG.tagline}</p>
              <p className="text-gray-500 mt-2 text-[10px]">GSTIN: 22AAAAA0000A1Z5</p>
              <p className="text-gray-500 text-[10px]">FSSAI: 10019011000000</p>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-3 mb-3 space-y-1">
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{new Date(receiptOrder.createdAt || Date.now()).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
              <div className="flex justify-between">
                <span>Invoice No:</span>
                <span>#{receiptOrder.orderNumber || receiptOrder.id.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{customerSession.name} ({customerSession.phone})</span>
              </div>
              <div className="flex justify-between font-bold mt-1.5 pt-1 border-t border-gray-200">
                <span>Table:</span>
                <span>{tableId}</span>
              </div>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-3 mb-3">
              <div className="flex justify-between font-bold mb-2 border-b border-gray-300 pb-1.5 text-[10px] uppercase">
                <span>Item</span>
                <span>Amount</span>
              </div>
              <div className="space-y-1.5">
                {receiptOrder.items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="pr-4">{item.quantity}x {item.item?.name || item.name}</span>
                    <span>₹{Number(item.totalPrice || item.price || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-b border-dashed border-gray-400 pb-3 mb-3 space-y-1">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{Number(receiptOrder.subtotal || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST (2.5%):</span>
                <span>₹{(Number(receiptOrder.taxTotal || 0) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (2.5%):</span>
                <span>₹{(Number(receiptOrder.taxTotal || 0) / 2).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-2 mt-1 border-t border-gray-300">
                <span>GRAND TOTAL:</span>
                <span>₹{Number(receiptOrder.total || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="text-center mb-3 print:hidden">
              <span className="bg-status-success text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> {isPaidCash ? 'Paid via Cash/POS' : 'Paid Online'}
              </span>
            </div>

            <div className="text-center mt-4 text-gray-600">
              <p>Thank you for dining with us!</p>
              <p className="mt-0.5 text-[10px]">Visit us again</p>
            </div>
          </div>

          <button
            onClick={handleDownloadReceipt}
            className="w-full py-3 bg-surface-card hover:bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-xs transition-colors print:hidden flex items-center justify-center gap-2 text-xs"
          >
            <Download className="w-4 h-4 text-brand-primary" /> Download Receipt PDF
          </button>

          {/* ─── CUSTOMER FEEDBACK CARD ────────────────────────────────────────── */}
          <div className="w-full bg-surface-card p-4 rounded-xl border border-border-default shadow-sm print:hidden">
            {feedbackSubmitted ? (
              <div className="text-center py-3 space-y-2">
                <div className="w-10 h-10 bg-status-success-bg text-status-success rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm text-content-primary">Thank You For Your Feedback!</h3>
                <div className="flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-content-muted'}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-content-muted">Your response helps us make every meal exceptional.</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-border-default pb-2">
                  <MessageSquare className="w-4 h-4 text-brand-primary" />
                  <h3 className="font-bold text-xs text-content-primary uppercase tracking-wider">Rate Your Dining Experience</h3>
                </div>

                {/* 5-Star Selector */}
                <div className="flex justify-center items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const activeRating = hoverRating || rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-125 focus:outline-none"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            star <= activeRating
                              ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                              : 'text-border-strong hover:text-amber-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Comment Textarea */}
                <div>
                  <textarea
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="How was your food and service? (Optional)"
                    className="w-full bg-surface-bg border border-border-default rounded-xl p-2.5 text-xs text-content-primary placeholder:text-content-muted focus:border-brand-primary outline-none resize-none"
                  />
                </div>

                {/* Submit Feedback Button */}
                <button
                  onClick={handleSubmitFeedback}
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                  {!isSubmitting && <Send className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="w-full py-3 bg-surface-elevated border border-border-default text-content-primary rounded-xl font-bold shadow-xs hover:bg-surface-input transition-colors print:hidden text-xs"
          >
            Leave Table (Logout)
          </button>
        </div>
      </div>
    </div>
  );
};
