"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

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

// Theme CSS Variables - centralized color management
export const themeStyles = {
  light: {
    // Backgrounds
    pageBg: 'bg-gray-50',
    cardBg: 'bg-white',
    inputBg: 'bg-white',
    hoverBg: 'hover:bg-gray-100',
    
    // Borders
    border: 'border-black',
    borderStyle: 'border-2',
    
    // Text Colors
    textPrimary: 'text-black',
    textSecondary: 'text-gray-600',
    textTertiary: 'text-gray-500',
    
    // Buttons
    primaryBtn: 'bg-orange-500 text-white border-black hover:bg-orange-600',
    secondaryBtn: 'border-black text-black hover:bg-gray-100',
    dangerBtn: 'bg-red-500 text-white border-black hover:bg-red-600',
    
    // Focus States
    focusBorder: 'focus:border-orange-500',
    
    // Status Colors
    statusNotStarted: 'bg-gray-100 text-gray-700',
    statusInProgress: 'bg-blue-100 text-blue-700',
    statusDelayed: 'bg-red-100 text-red-700',
    
    // Priority Colors
    priorityHigh: 'bg-red-100 text-red-700',
    priorityMedium: 'bg-yellow-100 text-yellow-700',
    priorityLow: 'bg-green-100 text-green-700',
    
    // Progress Bar
    progressBg: 'bg-gray-200',
    progressFill: 'bg-orange-500',
    
    // Placeholder
    placeholder: 'placeholder-gray-400',
    
    // Theme Toggle
    themeIcon: 'text-black',
    themeIconHover: 'text-orange-500',
    
    // Dropdown
    dropdownBg: 'bg-white',
    dropdownBorder: 'border-black',
    dropdownShadow: 'shadow-lg',
  },
  dark: {
    // Backgrounds
    pageBg: 'bg-orange-500',
    cardBg: 'bg-orange-500',
    inputBg: 'bg-orange-400',
    hoverBg: 'hover:bg-orange-400',
    
    // Borders
    border: 'border-black',
    borderStyle: 'border-2',
    
    // Text Colors
    textPrimary: 'text-black',
    textSecondary: 'text-black',
    textTertiary: 'text-black',
    
    // Buttons
    primaryBtn: 'bg-black text-white border-black hover:bg-zinc-800',
    secondaryBtn: 'border-black text-black hover:bg-orange-400',
    dangerBtn: 'bg-red-600 text-white border-red-600 hover:bg-red-700',
    
    // Focus States
    focusBorder: 'focus:border-white focus:text-white',
    
    // Status Colors
    statusNotStarted: 'bg-gray-500/20 text-gray-900',
    statusInProgress: 'bg-blue-500/20 text-blue-900',
    statusDelayed: 'bg-red-500/20 text-red-900',
    
    // Priority Colors
    priorityHigh: 'bg-red-500/20 text-red-900',
    priorityMedium: 'bg-yellow-500/20 text-yellow-900',
    priorityLow: 'bg-green-500/20 text-green-900',
    
    // Progress Bar
    progressBg: 'bg-orange-400',
    progressFill: 'bg-black',
    
    // Placeholder
    placeholder: 'placeholder-gray-600',
    
    // Theme Toggle
    themeIcon: 'text-black',
    themeIconHover: 'text-white',
    
    // Dropdown
    dropdownBg: 'bg-orange-400',
    dropdownBorder: 'border-black',
    dropdownShadow: 'shadow-lg',
  }
};

// Export theme helper function
export const getTheme = (darkMode: boolean) => darkMode ? themeStyles.dark : themeStyles.light;

export default function Header({ darkMode, setDarkMode }: HeaderProps) {
  const router = useRouter();
  const [hoveredTheme, setHoveredTheme] = useState(false);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState('');
  const [showSocialMediaDropdown, setShowSocialMediaDropdown] = useState(false);

  const theme = getTheme(darkMode);

  useEffect(() => {
    fetchUserData();
    setCurrentPath(window.location.pathname);
  }, []);

  // Save theme preference whenever it changes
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

      // First try to get from user_profiles
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*, employees(*)')
        .eq('auth_uid', user.id)
        .single();

      if (profile && profile.employees) {
        setEmployee(profile.employees);
      } else {
        // Fallback: check employees table directly by email
        const { data: employeeData } = await supabase
          .from('employees')
          .select('*')
          .eq('email', user.email)
          .single();

        if (employeeData) {
          // Create user_profile entry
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
      <header className={`${theme.pageBg} ${theme.borderStyle} ${theme.border} border-b transition-colors duration-700`}>
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="h-8 w-32 bg-black/10 animate-pulse rounded"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`${theme.pageBg} ${theme.borderStyle} ${theme.border} border-b transition-colors duration-700`}>
      <div className="container mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <h1 
              onClick={() => router.push('/HomePage')}
              className={`text-3xl font-light tracking-tight cursor-pointer transition-colors ${theme.textPrimary} hover:opacity-70`}
            >
              SocialGen
            </h1>
          </div>

          {/* Navigation Menu */}
          <nav className="flex items-center space-x-8">
            {/* Home */}
            <button
              onClick={() => router.push('/HomePage')}
              disabled={currentPath === '/HomePage'}
              className={`text-sm font-medium transition-colors ${
                currentPath === '/HomePage'
                  ? `${theme.textPrimary} opacity-50 cursor-not-allowed`
                  : `${theme.textPrimary} hover:opacity-70 cursor-pointer`
              }`}
            >
              Home
            </button>

            {/* Social Media with Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => {
                console.log('Mouse entered Social Media');
                setShowSocialMediaDropdown(true);
              }}
              onMouseLeave={() => {
                console.log('Mouse left Social Media');
                setShowSocialMediaDropdown(false);
              }}
            >
              <div
                className={`text-sm font-medium transition-colors flex items-center gap-1 ${theme.textPrimary} hover:opacity-70 cursor-pointer`}
              >
                Social Media TEST VERSION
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
                <div 
                  className={`absolute top-full left-0 mt-2 w-64 ${theme.dropdownBg} ${theme.borderStyle} ${theme.dropdownBorder} ${theme.dropdownShadow} rounded-lg overflow-hidden z-50`}
                >
                  {socialMediaSubItems.map((subItem) => (
                    <button
                      key={subItem.name}
                      onClick={() => router.push(subItem.path)}
                      className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors ${theme.textPrimary} ${theme.hoverBg} border-b ${theme.border} last:border-b-0`}
                    >
                      {subItem.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Blog Posts */}
            <button
              onClick={() => router.push('/BlogPostsPage')}
              disabled={currentPath === '/BlogPostsPage'}
              className={`text-sm font-medium transition-colors ${
                currentPath === '/BlogPostsPage'
                  ? `${theme.textPrimary} opacity-50 cursor-not-allowed`
                  : `${theme.textPrimary} hover:opacity-70 cursor-pointer`
              }`}
            >
              Blog Posts
            </button>

            {/* Accounting */}
            {canAccessAccounting() && (
              <button
                onClick={() => router.push('/AccountingPage')}
                disabled={currentPath === '/AccountingPage'}
                className={`text-sm font-medium transition-colors ${
                  currentPath === '/AccountingPage'
                    ? `${theme.textPrimary} opacity-50 cursor-not-allowed`
                    : `${theme.textPrimary} hover:opacity-70 cursor-pointer`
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
              <div className={`text-sm ${theme.textPrimary}`}>
                Welcome, <span className="font-medium">{employee.first_name} {employee.last_name}</span> ({employee.role})
              </div>
            )}

            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              onMouseEnter={() => setHoveredTheme(true)}
              onMouseLeave={() => setHoveredTheme(false)}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all hover:opacity-70 ${
                hoveredTheme ? theme.themeIconHover : theme.themeIcon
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
              className={`px-4 py-2 rounded-xl font-medium transition-all hover:opacity-90 ${theme.borderStyle} ${theme.primaryBtn}`}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}