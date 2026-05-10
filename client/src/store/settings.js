import { create } from 'zustand';
import api from '../utils/api';

const FALLBACK = {
  storeName: 'Unique Casual',
  announcement: 'Free delivery above ₹999  •  Shop Now  •  COD available pan-India',
  freeDeliveryAbove: 999,
  deliveryCharge: 79,
  codEnabled: true,
  contactPhone: '08828155875',
  contactEmail: 'hello@uniquecasual.in',
  whatsappNumber: '918828155875',
  whatsappMessage: "Hi! I'm interested in your products at Unique Casual",
  social: { instagram: '', facebook: '', youtube: '', twitter: '', threads: '', linkedin: '' },
};

export const useSettings = create((set, get) => ({
  loaded: false,
  data: FALLBACK,
  load: async () => {
    if (get().loaded) return;
    try {
      const { data } = await api.get('/settings');
      set({ data: { ...FALLBACK, ...data, social: { ...FALLBACK.social, ...(data.social || {}) } }, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
}));
