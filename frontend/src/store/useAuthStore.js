import { create } from 'zustand';
import api, { getErrorMessage } from '../api/axios';

const storedUser = (() => {
  try {
    const raw = localStorage.getItem('pg_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const storedToken = localStorage.getItem('pg_token') || null;

const useAuthStore = create((set, get) => ({
  user: storedUser,
  token: storedToken,
  loading: false,

  login: async (credentials) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('pg_token', data.token);
      localStorage.setItem('pg_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return { success: true, user: data.user };
    } catch (error) {
      set({ loading: false });
      return { success: false, message: getErrorMessage(error, 'Login failed') };
    }
  },

  register: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('pg_token', data.token);
      localStorage.setItem('pg_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, loading: false });
      return { success: true, user: data.user };
    } catch (error) {
      set({ loading: false });
      return { success: false, message: getErrorMessage(error, 'Registration failed') };
    }
  },

  refreshUser: async () => {
    if (!get().token) return;
    try {
      const { data } = await api.get('/auth/me');
      localStorage.setItem('pg_user', JSON.stringify(data.user));
      set({ user: data.user });
    } catch {
      get().logout();
    }
  },

  logout: () => {
    localStorage.removeItem('pg_token');
    localStorage.removeItem('pg_user');
    set({ user: null, token: null });
  },
}));

export default useAuthStore;
