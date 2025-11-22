"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

export default function Header({ darkMode, setDarkMode }: HeaderProps) {
  const router = useRouter();
  const [hoveredTheme, setHoveredTheme] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUserRole();
  }, []);

  const fetchUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // First check user_profiles for employee_id
        const { data: profileData } = await supabase
          .from('user_profiles')
          .select('employee_id, employees(role)')
          .eq('auth_uid', user.id)
          .single();

        if (profileData && profileData.employees) {
          setUserRole(profileData.employees.role);
        } else {
          // Fallback: check employees table directly by email
          const { data: employeeData } = await supabase
            .from('employees')
            .select('role')
            .eq('email', user.email)
            .single();

          if (employeeData) {
            setUserRole(employeeData.role);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const canAccessAccounting = () => {
    return userRole === 'Super-Admin' || userRole === 'Super-Manager';
  };

  const menuItems = [
    { name: 'Home', path: '/HomePage', accessible: true },
    { name: 'Social Media', path: '/SocialMediaPage', accessible: true },
    { name: 'Blog Posts', path: '/BlogPostsPage', accessible: true },
    { name: 'Accounting', path: '/AccountingPage', accessible: canAccessAccounting() },
  ];

  if (isLoading) {
    return (
      <header className={`${darkMode ? 'bg-orange-500' : 'bg-gray-50'} border-b-2 border-black transition-colors duration-700`}>
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="h-8 w-32 bg-black/10 animate-pulse rounded"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`${darkMode ? 'bg-orange-500' : 'bg-gray-50'} border-b-2 border-black transition-colors duration-700`}>
      <div className="container mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <h1 
              onClick={() => router.push('/HomePage')}
              className={`text-3xl font-light tracking-tight cursor-pointer transition-colors ${
                darkMode ? 'text-black hover:text-zinc-800' : 'text-black hover:text-orange-500'
              }`}
            >
              SocialGen
            </h1>
          </div>

          {/* Navigation Menu */}
          <nav className="flex items-center space-x-8">
            {menuItems.map((item) => (
              item.accessible && (
                <button
                  key={item.name}
                  onClick={() => router.push(item.path)}
                  className={`text-sm font-medium transition-colors ${
                    darkMode 
                      ? 'text-black hover:text-zinc-800' 
                      : 'text-black hover:text-orange-500'
                  }`}
                >
                  {item.name}
                </button>
              )
            ))}
          </nav>

          {/* Right Side: Theme Toggle & Logout */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              onMouseEnter={() => setHoveredTheme(true)}
              onMouseLeave={() => setHoveredTheme(false)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                darkMode 
                  ? hoveredTheme ? 'text-white' : 'text-black'
                  : hoveredTheme ? 'text-orange-500' : 'text-black'
              }`}
            >
              {darkMode ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5"></circle>
                  <line x1="12" y1="1" x2="12" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="23"></line>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                  <line x1="1" y1="12" x2="3" y2="12"></line>
                  <line x1="21" y1="12" x2="23" y2="12"></line>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className={`px-4 py-2 rounded-xl font-medium transition-all border-2 ${
                darkMode
                  ? 'bg-black text-white border-black hover:bg-zinc-800'
                  : 'bg-orange-500 text-white border-black hover:bg-orange-600'
              }`}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}