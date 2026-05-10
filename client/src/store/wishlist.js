import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useWishlist = create(persist((set, get) => ({
  ids: [],
  has: (id) => get().ids.includes(id),
  toggle: (id) => set({
    ids: get().ids.includes(id) ? get().ids.filter(x => x !== id) : [...get().ids, id],
  }),
  clear: () => set({ ids: [] }),
}), { name: 'uc-wishlist' }));
