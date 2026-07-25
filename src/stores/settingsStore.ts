import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { APP_CONFIG } from '@/config/app.config';

interface RestaurantSettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  taxRate: number;
  currency: string;
  receiptFooter: string;
}

interface SettingsState {
  settings: RestaurantSettings;
  setSettings: (settings: Partial<RestaurantSettings>) => void;
  getCurrencySymbol: () => string;
}

const defaultSettings: RestaurantSettings = {
  name: APP_CONFIG.name,
  email: APP_CONFIG.supportEmail,
  phone: '',
  address: '',
  taxRate: 5,
  currency: APP_CONFIG.currency,
  receiptFooter: 'Thank you for dining with us!',
};

const getSymbolForCurrency = (currencyCode: string) => {
  const map: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
  };
  return map[currencyCode] || currencyCode;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,
      setSettings: (newSettings) => 
        set((state) => ({ 
          settings: { ...state.settings, ...newSettings } 
        })),
      getCurrencySymbol: () => {
        return getSymbolForCurrency(get().settings.currency) || APP_CONFIG.currencySymbol;
      }
    }),
    {
      name: 'savory-settings-storage',
    }
  )
);
