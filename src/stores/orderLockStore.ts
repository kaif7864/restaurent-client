import { create } from 'zustand';

interface OrderLockState {
  lockedOrderIds: Set<string>;
  lockOrder: (orderId: string) => void;
  unlockOrder: (orderId: string) => void;
  isOrderLocked: (orderId: string) => boolean;
}

export const useOrderLockStore = create<OrderLockState>((set, get) => ({
  lockedOrderIds: new Set<string>(),
  lockOrder: (orderId: string) => {
    set((state) => {
      const next = new Set(state.lockedOrderIds);
      next.add(orderId);
      return { lockedOrderIds: next };
    });
  },
  unlockOrder: (orderId: string) => {
    set((state) => {
      const next = new Set(state.lockedOrderIds);
      next.delete(orderId);
      return { lockedOrderIds: next };
    });
  },
  isOrderLocked: (orderId: string) => {
    return get().lockedOrderIds.has(orderId);
  },
}));
