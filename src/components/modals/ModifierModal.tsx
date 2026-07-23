import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MenuItem } from '@/services/menu.service';
import { CartItemModifier } from '@/stores/posStore';

interface ModifierModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItem | null;
  onConfirm: (modifiers: CartItemModifier[]) => void;
}

const ModifierModal: React.FC<ModifierModalProps> = ({ isOpen, onClose, item, onConfirm }) => {
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, { optionName: string, price: number }>>({});

  useEffect(() => {
    if (isOpen) {
      // Reset selected modifiers when opened
      setSelectedModifiers({});
      
      // Auto-select first option for required groups
      if (item?.metadata?.modifiers) {
        const initialSelections: Record<string, { optionName: string, price: number }> = {};
        item.metadata.modifiers.forEach(group => {
          if (group.options.length > 0) {
            // Since we aren't storing `isRequired` right now, just assume size/variants are required and pick first by default
            initialSelections[group.name] = { 
              optionName: group.options[0].name, 
              price: group.options[0].price 
            };
          }
        });
        setSelectedModifiers(initialSelections);
      }
    }
  }, [isOpen, item]);

  if (!item || !item.metadata?.modifiers || item.metadata.modifiers.length === 0) return null;

  const handleSelect = (groupName: string, optionName: string, price: number) => {
    setSelectedModifiers(prev => ({
      ...prev,
      [groupName]: { optionName, price }
    }));
  };

  const handleConfirm = () => {
    const finalModifiers: CartItemModifier[] = Object.entries(selectedModifiers).map(([groupName, data]) => ({
      groupName,
      optionName: data.optionName,
      price: data.price
    }));
    onConfirm(finalModifiers);
    onClose();
  };

  const totalPrice = Number(item.price) + Object.values(selectedModifiers).reduce((sum, data) => sum + Number(data.price), 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="bg-surface-card w-full max-w-md flex flex-col rounded-2xl shadow-xl overflow-hidden border border-border-default"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-default bg-surface-card z-10">
              <div>
                <h3 className="text-xl font-semibold text-content-primary leading-tight">
                  {item.name}
                </h3>
                <p className="text-sm text-content-secondary mt-1">Customize your item</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-content-secondary hover:text-content-primary hover:bg-surface-elevated rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh] space-y-6 custom-scrollbar bg-surface-bg">
              {item.metadata.modifiers.map(group => (
                <div key={group.name} className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <h4 className="font-bold text-content-primary">{group.name}</h4>
                    <span className="text-xs font-semibold text-status-info bg-status-info-bg px-2 py-0.5 rounded border border-status-info/20">
                      Required
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {group.options.map(option => {
                      const isSelected = selectedModifiers[group.name]?.optionName === option.name;
                      return (
                        <button
                          key={option.name}
                          onClick={() => handleSelect(group.name, option.name, option.price)}
                          className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all duration-200 text-left ${
                            isSelected 
                              ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' 
                              : 'border-border-default bg-surface-card text-content-primary hover:border-brand-primary/50'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className={`font-semibold ${isSelected ? 'text-brand-primary' : 'text-content-primary'}`}>
                              {option.name}
                            </span>
                            <span className="text-xs font-medium text-content-secondary">
                              {option.price > 0 ? `+₹${option.price}` : 'Free'}
                            </span>
                          </div>
                          {isSelected && (
                            <Check className="w-5 h-5 text-brand-primary shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-border-default bg-surface-card shrink-0">
              <Button onClick={handleConfirm} className="w-full flex justify-between items-center py-6 text-lg">
                <span>Add to Cart</span>
                <span className="font-bold bg-white/20 px-3 py-1 rounded-lg">₹{totalPrice}</span>
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ModifierModal;
