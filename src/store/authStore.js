
import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  businessId: localStorage.getItem('businessId') || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  
  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token, isAuthenticated: true });
  },
  
  setBusinessId: (id) => {
    localStorage.setItem('businessId', id);
    set({ businessId: id });
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('businessId');
    set({ user: null, token: null, isAuthenticated: false, businessId: null });
  },
  
  setUser: (user) => set({ user }),
}));

export default useAuthStore;
