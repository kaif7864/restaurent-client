import { create } from 'zustand';
import { useSettingsStore } from './settingsStore';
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
  seatNumber?: number;
  course?: 'starter' | 'main' | 'dessert';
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
  addItem: (item: MenuItem, modifiers?: CartItemModifier[], seatNumber?: number, course?: 'starter' | 'main' | 'dessert') => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateNotes: (cartItemId: string, notes: string) => void;
  updateSeatNumber: (cartItemId: string, seatNumber: number) => void;
  updateCourse: (cartItemId: string, course: 'starter' | 'main' | 'dessert') => void;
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
  taxRate: 5,

  setOrderType: (type) => set({ orderType: type }),
  
  setTableId: (id) => set({ tableId: id }),

  addItem: (menuItem, modifiers, seatNumber, course = 'main') => set((state) => {
    // Check if item already exists WITHOUT special notes and with SAME modifiers and SAME seat and SAME course
    const existingIndex = state.cart.findIndex(i => {
      if (i.menuItem.id !== menuItem.id || i.notes || i.seatNumber !== seatNumber || i.course !== course) return false;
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
        selectedModifiers: modifiers,
        seatNumber,
        course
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

  updateSeatNumber: (cartItemId, seatNumber) => set((state) => ({
    cart: state.cart.map(item => 
      item.id === cartItemId ? { ...item, seatNumber } : item
    )
  })),

  updateCourse: (cartItemId, course) => set((state) => ({
    cart: state.cart.map(item => 
      item.id === cartItemId ? { ...item, course } : item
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
    const { getSubtotal } = get();
    const taxRate = useSettingsStore.getState().settings?.taxRate ?? 5;
    return getSubtotal() * (taxRate / 100);
  },

  getTotal: () => {
    const { getSubtotal, getTax } = get();
    return getSubtotal() + getTax();
  }
}));
