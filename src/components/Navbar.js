'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { isAuthenticated, getUser, clearAuth, isAdmin } from '@/lib/auth';
import { authAPI } from '@/lib/api';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getUser());
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuth();
      setUser(null);
      router.push('/login');
    }
  };

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="text-xl font-bold">
              Productivity Manager
            </Link>
            <div className="flex space-x-4">
              <Link 
                href="/dashboard" 
                className={`hover:text-blue-200 ${pathname === '/dashboard' ? 'font-bold' : ''}`}
              >
                Dashboard
              </Link>
              <Link 
                href="/expenses" 
                className={`hover:text-blue-200 ${pathname.startsWith('/expenses') ? 'font-bold' : ''}`}
              >
                Expenses
              </Link>
              <Link 
                href="/tasks" 
                className={`hover:text-blue-200 ${pathname.startsWith('/tasks') ? 'font-bold' : ''}`}
              >
                Tasks
              </Link>
              {isAdmin() && (
                <Link 
                  href="/admin" 
                  className={`hover:text-blue-200 ${pathname === '/admin' ? 'font-bold' : ''}`}
                >
                  Admin
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm">
              {user?.name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}