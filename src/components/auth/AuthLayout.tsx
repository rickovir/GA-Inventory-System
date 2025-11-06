'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { Toaster } from '@/components/ui/sonner';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isAuthenticated, initializeAuth } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Check if we have auth data in localStorage first
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth-token');
      const userStr = localStorage.getItem('auth-user');

      console.log('AuthLayout - Checking localStorage:', {
        hasToken: !!token,
        hasUser: !!userStr,
        pathname
      });

      // If we have token and user, initialize auth immediately
      if (token && userStr) {
        initializeAuth();
      }

      // Mark initialization as complete
      setIsInitializing(false);
    }
  }, [initializeAuth, pathname]);

  // Show loading spinner while initializing authentication
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="relative mb-8">
            <img src="/salt.png" alt="Loading" className="w-16 h-16 mx-auto animate-pulse-soft" />
            <div className="absolute inset-0 w-16 h-16 mx-auto border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          </div>
          <p className="text-muted-foreground text-sm animate-pulse-soft">Initializing system...</p>
        </div>
      </div>
    );
  }

  // If on login page, show only the login page
  if (pathname.includes('/auth/login')) {
    return (
      <>
        {children}
        <Toaster />
      </>
    );
  }

  // If not authenticated and not on login page, redirect to login
  if (!isAuthenticated) {
    console.log('AuthLayout - Not authenticated, redirecting to login');
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
      return null;
    }
  }

  console.log('AuthLayout - User is authenticated, showing app layout');
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}