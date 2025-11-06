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
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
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
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}