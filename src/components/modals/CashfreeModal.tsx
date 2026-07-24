import React, { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import { Loader2, ExternalLink, CheckCircle } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface CashfreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  billId?: string;
  onSuccess: () => void;
}

const CashfreeModal: React.FC<CashfreeModalProps> = ({ isOpen, onClose, amount, billId, onSuccess }) => {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const [linkId, setLinkId] = useState<string | null>(null);
  const [status, setStatus] = useState<'initializing' | 'waiting' | 'paid' | 'error'>('initializing');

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
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to initialize payment gateway');
        setStatus('error');
      }
    };

    initPayment();
  }, [isOpen, amount, billId]);

  useEffect(() => {
    if (status !== 'waiting' || !linkId) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/payments/cashfree-status/${linkId}`);
        if (res.data.status === 'PAID') {
          setStatus('paid');
          clearInterval(interval);
          toast.success('Payment received successfully via Cashfree!');
          onSuccess();
        }
      } catch (err) {
        console.error('Error checking status', err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [status, linkId, onSuccess]);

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
      </div>
    </Modal>
  );
};

export default CashfreeModal;
