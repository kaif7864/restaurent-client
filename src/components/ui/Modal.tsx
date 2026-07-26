import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, className }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className={`bg-surface-card border border-border-default rounded-2xl w-full ${className || 'max-w-md'} shadow-modal overflow-hidden flex flex-col max-h-[90vh]`}>
        <div className="flex justify-between items-center px-5 py-4 border-b border-border-default bg-surface-elevated shrink-0">
          <h2 className="text-lg font-black text-content-primary">{title}</h2>
          <button onClick={onClose} className="p-1 text-content-muted hover:text-content-primary hover:bg-surface-card rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto custom-scrollbar flex-1">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
