import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import api from './api';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        token: null,
        isAuthenticated: false,
        login: async (email: string, password: string) => {
          try {
            const response = await api.post('/auth/login', { email, password });
            console.log('Login response:', response.data); // Debug log

            // Handle response according to API contract
            let user, token;
            if (response.data.success && response.data.data) {
              // API contract format: { success: true, data: { user, token } }
              user = response.data.data.user;
              token = response.data.data.token;
            } else {
              // Direct format: { user, token }
              user = response.data.user;
              token = response.data.token;
            }

            console.log('Extracted user:', user, 'token:', token); // Debug log

            if (!user || !token) {
              throw new Error('Invalid response: user or token missing');
            }

            // Update Zustand store
            set({ user, token, isAuthenticated: true });

            // Sync with localStorage for API interceptor
            if (typeof window !== 'undefined') {
              localStorage.setItem('auth-token', token);
              localStorage.setItem('auth-user', JSON.stringify(user));
              console.log('Stored auth token in localStorage'); // Debug log
            }
          } catch (error) {
            console.error('Login failed:', error);
            throw error;
          }
        },
        logout: () => {
          console.log('Logging out - clearing auth state'); // Debug log

          // Update Zustand store
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          });

          // Clear localStorage
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth-token');
            localStorage.removeItem('auth-user');
          }
        },
        initializeAuth: () => {
          // Initialize auth from localStorage on app load
          if (typeof window !== 'undefined') {
            const token = localStorage.getItem('auth-token');
            const userStr = localStorage.getItem('auth-user');

            console.log('Initializing auth, found token:', !!token, 'user:', !!userStr); // Debug log

            if (token && userStr) {
              try {
                const user = JSON.parse(userStr);
                console.log('Setting authenticated state for user:', user.email); // Debug log
                set({ user, token, isAuthenticated: true });
              } catch (error) {
                console.error('Failed to parse stored user data:', error);
                // Clear corrupted data
                localStorage.removeItem('auth-token');
                localStorage.removeItem('auth-user');
              }
            } else {
              console.log('No auth data found in localStorage'); // Debug log
            }
          }
        },
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          user: state.user,
          token: state.token,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    )
  )
);

// Global function to handle auth errors and force logout
export const handleAuthError = () => {
  console.log('Authentication error detected - forcing logout');

  // Clear localStorage immediately
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('auth-user');
  }

  // Update store state
  const { logout } = useAuthStore.getState();
  logout();

  // Redirect to login page
  if (typeof window !== 'undefined') {
    window.location.href = '/auth/login';
  }
};