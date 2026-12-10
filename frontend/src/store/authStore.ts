import { create } from 'zustand';

interface User {
  id: number;
  email: string;
  name: string;
  avatar_url: string | null;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('pos-access-token') || null,
  isAuthenticated: !!localStorage.getItem('pos-access-token'),
  login: (user, token) => {
    localStorage.setItem('pos-access-token', token);
    set({ user, accessToken: token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('pos-access-token');
    localStorage.removeItem('pos-refresh-token');
    set({ user: null, accessToken: null, isAuthenticated: false });
  },
}));
