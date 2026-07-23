import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-card border border-border-default rounded-xl w-full max-w-md shadow-modal overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-border-default bg-surface-elevated">
          <h2 className="text-lg font-bold text-content-primary">{title}</h2>
          <button onClick={onClose} className="p-1 text-content-muted hover:text-content-primary rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
