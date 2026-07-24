import React from 'react';
import { X, Clock, Users, Flame, BookOpen } from 'lucide-react';
import Modal from '@/components/ui/Modal';

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: any;
}

const RecipeModal: React.FC<RecipeModalProps> = ({ isOpen, onClose, item }) => {
  if (!item) return null;
  const recipe = item.item.description || item.item.metadata?.recipe || 'No recipe details available for this item.';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Recipe: ${item.item.name}`}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4 text-brand-primary">
          <BookOpen className="w-6 h-6" />
          <h3 className="text-lg font-bold font-display">Ingredients & Instructions</h3>
        </div>
        <div className="bg-surface-bg p-4 rounded-xl border border-border-default whitespace-pre-wrap text-content-primary leading-relaxed font-medium">
          {recipe}
        </div>
        <div className="mt-6 flex justify-end">
          <button 
            onClick={onClose}
            className="ui-button ui-button-md bg-surface-elevated text-content-primary hover:bg-border-default"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RecipeModal;
