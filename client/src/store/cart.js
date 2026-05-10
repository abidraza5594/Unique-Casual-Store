import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const lineKey = (i) => `${i.product}::${i.size || ''}::${i.color || ''}`;

export const useCart = create(persist((set, get) => ({
  items: [],
  isOpen: false,

  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set({ isOpen: !get().isOpen }),

  add: (item) => {
    const items = [...get().items];
    const idx = items.findIndex(i => lineKey(i) === lineKey(item));
    const max = Math.min(10, item.maxStock || 10);
    if (idx >= 0) items[idx].quantity = Math.min(max, items[idx].quantity + (item.quantity || 1));
    else items.push({ ...item, quantity: Math.min(max, item.quantity || 1) });
    set({ items, isOpen: true });
  },
  setQty: (key, qty) => {
    const items = get().items.map(i => {
      if (lineKey(i) !== key) return i;
      const max = Math.min(10, i.maxStock || 10);
      return { ...i, quantity: Math.max(1, Math.min(max, qty)) };
    });
    set({ items });
  },
  remove: (key) => set({ items: get().items.filter(i => lineKey(i) !== key) }),
  clear: () => set({ items: [] }),

  subtotal: () => get().items.reduce((s, i) => s + (i.price || 0) * i.quantity, 0),
  count: () => get().items.reduce((s, i) => s + i.quantity, 0),
}), { name: 'uc-cart' }));

export { lineKey };
