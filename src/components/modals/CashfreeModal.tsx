import React, { useEffect, useState, useRef } from 'react';
import Modal from '@/components/ui/Modal';
import { Loader2, ExternalLink, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface CashfreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  billId?: string;
  onSuccess: () => void;
}

// BUG 17: Maximum polling time before timeout (15 minutes)
const MAX_POLLING_DURATION_MS = 15 * 60 * 1000;
const POLL_INTERVAL_MS = 3000;

const CashfreeModal: React.FC<CashfreeModalProps> = ({ isOpen, onClose, amount, billId, onSuccess }) => {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const [linkId, setLinkId] = useState<string | null>(null);
  const [status, setStatus] = useState<'initializing' | 'waiting' | 'paid' | 'error' | 'timeout'>('initializing');
  
  // BUG 16: Use ref for onSuccess to avoid dependency changes triggering interval recreation
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  // Track polling start time for timeout
  const pollingStartRef = useRef<number>(0);

  useEffect(() => {
    if (!isOpen) {
      setLinkUrl(null);
      setLinkId(null);
      setStatus('initializing');
      return;
    }

    const initPayment = async () => {
      try {
        const res = await api.post('/payments/cashfree-link', { amount, billId });
        setLinkUrl(res.data.link_url);
        setLinkId(res.data.link_id);
        setStatus('waiting');
        pollingStartRef.current = Date.now();
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to initialize payment gateway');
        setStatus('error');
      }
    };

    initPayment();
  }, [isOpen, amount, billId]);

  // BUG 16: Separate effect for polling — only depends on status and linkId (not onSuccess)
  useEffect(() => {
    if (status !== 'waiting' || !linkId) return;

    const interval = setInterval(async () => {
      // BUG 17: Check if we've exceeded the max polling duration
      if (Date.now() - pollingStartRef.current > MAX_POLLING_DURATION_MS) {
        clearInterval(interval);
        setStatus('timeout');
        toast.error('Payment link timed out. Please try again or use a different payment method.');
        return;
      }

      try {
        const res = await api.get(`/payments/cashfree-status/${linkId}`);
        if (res.data.status === 'PAID') {
          setStatus('paid');
          clearInterval(interval);
          toast.success('Payment received successfully via Cashfree!');
          onSuccessRef.current();
        }
      } catch (err) {
        console.error('Error checking status', err);
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [status, linkId]); // BUG 16: onSuccess removed from deps — using ref instead

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cashfree Payment Gateway">
      <div className="flex flex-col items-center justify-center p-6 space-y-6">
        {status === 'initializing' && (
          <div className="flex flex-col items-center text-content-muted">
            <Loader2 className="w-12 h-12 animate-spin mb-4 text-brand-primary" />
            <p className="font-bold">Generating Payment Link...</p>
          </div>
        )}

        {status === 'waiting' && linkUrl && (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mb-2">
              <ExternalLink className="w-8 h-8 text-brand-primary" />
            </div>
            <h3 className="text-xl font-bold text-content-primary">Payment Pending</h3>
            <p className="text-content-secondary text-center">
              Please click the button below to complete your payment, or have the customer scan the QR code on the payment page.
            </p>
            <a 
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 px-6 py-3 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-secondary transition-colors"
            >
              Open Payment Page
            </a>
            <p className="text-sm text-content-muted mt-4 animate-pulse">Waiting for payment confirmation...</p>
          </div>
        )}

        {status === 'paid' && (
          <div className="flex flex-col items-center text-status-success">
            <CheckCircle className="w-16 h-16 mb-4" />
            <h3 className="text-2xl font-bold">Payment Successful</h3>
            <p className="text-content-secondary mt-2">The table session is being closed.</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center text-status-error">
            <p className="font-bold">Failed to connect to Cashfree.</p>
            <button onClick={onClose} className="mt-4 px-4 py-2 border border-border-default rounded-lg text-content-primary">Cancel</button>
          </div>
        )}

        {/* BUG 17: Timeout state */}
        {status === 'timeout' && (
          <div className="flex flex-col items-center text-status-warning space-y-3">
            <AlertTriangle className="w-12 h-12" />
            <h3 className="text-lg font-bold text-content-primary">Payment Link Expired</h3>
            <p className="text-content-secondary text-center text-sm">
              The payment link has timed out after 15 minutes. Please close and try again.
            </p>
            <button onClick={onClose} className="mt-4 px-4 py-2 bg-brand-primary text-white rounded-xl font-bold">Close & Retry</button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default CashfreeModal;
