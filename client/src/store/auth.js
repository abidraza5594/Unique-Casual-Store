import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

export const useAuth = create(persist((set, get) => ({
  user: null,
  token: null,

  hydrate: async () => {
    if (!get().token) return;
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user });
    } catch { set({ user: null, token: null }); localStorage.removeItem('uc_token'); }
  },

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('uc_token', data.token);
    set({ user: data.user, token: data.token });
    return data.user;
  },
  signup: async (payload) => {
    const { data } = await api.post('/auth/signup', payload);
    localStorage.setItem('uc_token', data.token);
    set({ user: data.user, token: data.token });
    return data.user;
  },
  requestOtp: async (phone) => (await api.post('/auth/otp/request', { phone })).data,
  verifyOtp: async (phone, otp, name) => {
    const { data } = await api.post('/auth/otp/verify', { phone, otp, name });
    localStorage.setItem('uc_token', data.token);
    set({ user: data.user, token: data.token });
    return data.user;
  },
  logout: () => {
    localStorage.removeItem('uc_token');
    set({ user: null, token: null });
  },
  setUser: (user) => set({ user }),
}), { name: 'uc-auth', partialize: (s) => ({ token: s.token, user: s.user }) }));
