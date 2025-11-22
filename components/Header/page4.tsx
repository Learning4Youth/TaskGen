"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { getTaskGenTheme } from '@/lib/theme';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  company: string;
}

export default function Header({ darkMode, setDarkMode }: HeaderProps) {
  const router = useRouter();
  const [hoveredTheme, setHoveredTheme] = useState(false);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState('');
  const [showSocialMediaDropdown, setShowSocialMediaDropdown] = useState(false);

  const theme = getTaskGenTheme(darkMode);

  useEffect(() => {
    fetchUserData();
    setCurrentPath(window.location.pathname);
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const fetchUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/');
        return;
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*, employees(*)')
        .eq('auth_uid', user.id)
        .single();

      if (profile && profile.employees) {
        setEmployee(profile.employees);
      } else {
        const { data: employeeData } = await supabase
          .from('employees')
          .select('*')
          .eq('email', user.email)
          .single();

        if (employeeData) {
          await supabase
            .from('user_profiles')
            .insert({
              auth_uid: user.id,
              email: user.email,
              employee_id: employeeData.employee_id
            });

          setEmployee(employeeData);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      router.push('/');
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
    return employee?.role === 'Super-Admin' || employee?.role === 'Super-Manager';
  };

  const socialMediaSubItems = [
    { name: 'Image Generator', path: '/ImageGeneratorPage' },
    { name: 'Gamma Presentation Generator', path: '/GammaPresentationGeneratorPage' },
    { name: 'LinkedIn Post & Carousel', path: '/LinkedInPostCarouselPage' },
    { name: 'Short Video', path: '/ShortVideoPage' },
    { name: 'Long Video', path: '/LongVideoPage' },
    { name: 'Lyrics & Songs', path: '/Lyrics&SongsPage' },
    { name: 'Quiz Generator', path: '/QuizGeneratorPage' },
  ];

  if (isLoading) {
    return (
      <header className={`${theme.pageBg} ${theme.border} border-b transition-colors duration-500`}>
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className={`h-8 w-32 ${theme.inputBg} animate-pulse rounded`}></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`${theme.pageBg} ${theme.border} border-b transition-colors duration-500`}>
      <div className="container mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <h1 
              onClick={() => router.push('/HomePage')}
              className={`text-3xl font-bold tracking-tight cursor-pointer transition-colors ${
                darkMode ? 'text-white hover:text-blue-200' : `${theme.textPrimary} hover:opacity-70`
              }`}
            >
              TaskGen
            </h1>
          </div>

          {/* Navigation Menu */}
          <nav className="flex items-center space-x-8">
            {/* Home */}
            <button
              onClick={() => router.push('/HomePage')}
              disabled={currentPath === '/HomePage'}
              className={`text-sm font-semibold transition-colors ${
                currentPath === '/HomePage'
                  ? darkMode ? 'text-white/50 cursor-not-allowed' : `${theme.textPrimary} opacity-50 cursor-not-allowed`
                  : darkMode ? 'text-white hover:text-blue-200 cursor-pointer' : `${theme.textPrimary} hover:opacity-70 cursor-pointer`
              }`}
            >
              Home
            </button>

            {/* Social Media with Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setShowSocialMediaDropdown(true)}
              onMouseLeave={() => setShowSocialMediaDropdown(false)}
            >
              <div
                className={`text-sm font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                  darkMode ? 'text-white hover:text-blue-200' : `${theme.textPrimary} hover:opacity-70`
                }`}
              >
                Social Media
                <svg 
                  width="12" 
                  height="12" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                  className={`transition-transform ${showSocialMediaDropdown ? 'rotate-180' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>

              {/* Dropdown Menu */}
              {showSocialMediaDropdown && (
                <div className={`absolute top-full left-0 pt-2 z-50`}>
                  <div className={`w-64 ${theme.cardBg} ${theme.border} shadow-xl rounded-xl overflow-hidden`}>
                    {socialMediaSubItems.map((subItem) => (
                      <button
                        key={subItem.name}
                        onClick={() => router.push(subItem.path)}
                        className={`w-full text-left px-4 py-3 text-sm font-semibold transition-colors ${theme.textPrimary} hover:bg-blue-50 border-b ${theme.border} last:border-b-0`}
                      >
                        {subItem.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Blog Posts */}
            <button
              onClick={() => router.push('/BlogPostsPage')}
              disabled={currentPath === '/BlogPostsPage'}
              className={`text-sm font-semibold transition-colors ${
                currentPath === '/BlogPostsPage'
                  ? darkMode ? 'text-white/50 cursor-not-allowed' : `${theme.textPrimary} opacity-50 cursor-not-allowed`
                  : darkMode ? 'text-white hover:text-blue-200 cursor-pointer' : `${theme.textPrimary} hover:opacity-70 cursor-pointer`
              }`}
            >
              Blog Posts
            </button>

            {/* Accounting */}
            {canAccessAccounting() && (
              <button
                onClick={() => router.push('/AccountingPage')}
                disabled={currentPath === '/AccountingPage'}
                className={`text-sm font-semibold transition-colors ${
                  currentPath === '/AccountingPage'
                    ? darkMode ? 'text-white/50 cursor-not-allowed' : `${theme.textPrimary} opacity-50 cursor-not-allowed`
                    : darkMode ? 'text-white hover:text-blue-200 cursor-pointer' : `${theme.textPrimary} hover:opacity-70 cursor-pointer`
                }`}
              >
                Accounting
              </button>
            )}
          </nav>

          {/* Right Side: User Info, Theme Toggle & Logout */}
          <div className="flex items-center space-x-4">
            {/* User Info */}
            {employee && (
              <div className={`text-sm ${darkMode ? 'text-white' : theme.textPrimary}`}>
                Welcome, <span className="font-semibold">{employee.first_name} {employee.last_name}</span> ({employee.role})
              </div>
            )}

            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-3 rounded-xl transition-all duration-300 ${theme.themeToggleBtn}`}
              aria-label="Toggle theme"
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
              className={`px-6 py-2.5 rounded-xl font-semibold transition-all shadow-lg ${theme.primaryBtn}`}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}