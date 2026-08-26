import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

// Persist basic auth state in localStorage to survive reloads, 
// though the token interceptor handles actual API auth.
export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('nav_user') || 'null'),
  token: localStorage.getItem('nav_token'),
  isAuthenticated: !!localStorage.getItem('nav_token'),
  
  login: (user, token) => {
    localStorage.setItem('nav_user', JSON.stringify(user));
    localStorage.setItem('nav_token', token);
    set({ user, token, isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.removeItem('nav_user');
    localStorage.removeItem('nav_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
