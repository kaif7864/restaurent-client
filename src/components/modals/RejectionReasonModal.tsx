import React, { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { AlertTriangle, XCircle, Check } from 'lucide-react';

interface RejectionReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  orderNumber?: string;
  isSubmitting?: boolean;
}

const PRESET_REASONS = [
  'Item Out of Stock / Ingredients Finished',
  'Kitchen Busy / High Rush Delay',
  'Dish Unavailable Today',
  'Customer Request'
];

const RejectionReasonModal: React.FC<RejectionReasonModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  orderNumber,
  isSubmitting = false,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESET_REASONS[0]);
  const [customReason, setCustomReason] = useState<string>('');

  const finalReason = selectedPreset === 'Custom' ? customReason.trim() : selectedPreset;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalReason) return;
    onConfirm(finalReason);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Order / Item" className="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-3 p-3 bg-status-error-bg/60 border border-status-error/30 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-status-error flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-status-error">Specify Rejection Reason</p>
            <p className="text-[11px] text-content-secondary mt-0.5">
              This reason will be displayed directly to the customer on their screen.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-content-muted uppercase tracking-wider block">
            Select Reason
          </label>
          <div className="grid grid-cols-1 gap-2">
            {PRESET_REASONS.map((preset) => (
              <button
                type="button"
                key={preset}
                onClick={() => setSelectedPreset(preset)}
                className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-all flex items-center justify-between ${
                  selectedPreset === preset
                    ? 'bg-brand-primary/10 border-brand-primary text-brand-primary shadow-xs'
                    : 'bg-surface-elevated border-border-default text-content-secondary hover:bg-surface-hover'
                }`}
              >
                <span>{preset}</span>
                {selectedPreset === preset && <Check className="w-4 h-4 text-brand-primary" />}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedPreset('Custom')}
              className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-all flex items-center justify-between ${
                selectedPreset === 'Custom'
                  ? 'bg-brand-primary/10 border-brand-primary text-brand-primary shadow-xs'
                  : 'bg-surface-elevated border-border-default text-content-secondary hover:bg-surface-hover'
              }`}
            >
              <span>✏️ Other Custom Reason...</span>
              {selectedPreset === 'Custom' && <Check className="w-4 h-4 text-brand-primary" />}
            </button>
          </div>
        </div>

        {selectedPreset === 'Custom' && (
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-content-secondary block">Custom Reason Note</label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Chef is not available for this item..."
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-surface-input border border-border-default rounded-xl focus:outline-none focus:border-brand-primary"
            />
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-2.5 bg-surface-elevated border border-border-default text-content-secondary rounded-xl text-xs font-bold hover:bg-surface-hover transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !finalReason}
            className="flex-1 py-2.5 bg-status-error text-white rounded-xl text-xs font-bold hover:bg-status-error/90 transition-colors shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" /> Confirm Rejection
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default RejectionReasonModal;
