import { create } from 'zustand';
import { MenuItem } from '@/services/menu.service';

export interface CartItemModifier {
  groupName: string;
  optionName: string;
  price: number;
}

export interface CartItem {
  id: string; // unique ID for cart instance
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
  selectedModifiers?: CartItemModifier[];
}

interface POSState {
  cart: CartItem[];
  orderType: 'dine_in' | 'takeout' | 'delivery';
  tableId: string | null;
  taxRate: number; // e.g. 0.05 for 5%

  // Actions
  setOrderType: (type: 'dine_in' | 'takeout' | 'delivery') => void;
  setTableId: (id: string | null) => void;
  addItem: (item: MenuItem, modifiers?: CartItemModifier[]) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateNotes: (cartItemId: string, notes: string) => void;
  clearCart: () => void;
  
  // Computed values
  getSubtotal: () => number;
  getTax: () => number;
  getTotal: () => number;
}

export const usePOSStore = create<POSState>((set, get) => ({
  cart: [],
  orderType: 'dine_in',
  tableId: null,
  taxRate: 0.05, // 5% GST

  setOrderType: (type) => set({ orderType: type }),
  
  setTableId: (id) => set({ tableId: id }),

  addItem: (menuItem, modifiers) => set((state) => {
    // Check if item already exists WITHOUT special notes and with SAME modifiers
    const existingIndex = state.cart.findIndex(i => {
      if (i.menuItem.id !== menuItem.id || i.notes) return false;
      const m1 = JSON.stringify(i.selectedModifiers || []);
      const m2 = JSON.stringify(modifiers || []);
      return m1 === m2;
    });
    
    if (existingIndex >= 0) {
      const newCart = [...state.cart];
      newCart[existingIndex].quantity += 1;
      return { cart: newCart };
    }

    // Add as new item
    return {
      cart: [...state.cart, {
        id: crypto.randomUUID(),
        menuItem,
        quantity: 1,
        selectedModifiers: modifiers
      }]
    };
  }),

  removeItem: (cartItemId) => set((state) => ({
    cart: state.cart.filter(item => item.id !== cartItemId)
  })),

  updateQuantity: (cartItemId, quantity) => set((state) => {
    if (quantity <= 0) {
      return { cart: state.cart.filter(item => item.id !== cartItemId) };
    }
    return {
      cart: state.cart.map(item => 
        item.id === cartItemId ? { ...item, quantity } : item
      )
    };
  }),

  updateNotes: (cartItemId, notes) => set((state) => ({
    cart: state.cart.map(item => 
      item.id === cartItemId ? { ...item, notes } : item
    )
  })),

  clearCart: () => set({ cart: [], tableId: null }),

  getSubtotal: () => {
    const { cart } = get();
    return cart.reduce((total, item) => {
      const itemBasePrice = Number(item.menuItem.price);
      const modifiersPrice = item.selectedModifiers?.reduce((sum, mod) => sum + Number(mod.price), 0) || 0;
      return total + ((itemBasePrice + modifiersPrice) * item.quantity);
    }, 0);
  },

  getTax: () => {
    const { getSubtotal, taxRate } = get();
    return getSubtotal() * taxRate;
  },

  getTotal: () => {
    const { getSubtotal, getTax } = get();
    return getSubtotal() + getTax();
  }
}));
