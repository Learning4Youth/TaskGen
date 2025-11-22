"use client";

import React, { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Simulated authentication - replace with your actual auth logic
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (email && password) {
        console.log('Login successful!');
        alert('Login successful! Redirect to /HomePage');
        // In your actual app: window.location.href = '/HomePage';
      } else {
        setError('Please enter both email and password');
      }
      
      setIsLoading(false);
    } catch (err) {
      console.error('Catch error:', err);
      setError('Login failed');
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${
      darkMode 
        ? 'bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900' 
        : 'bg-gradient-to-br from-white via-blue-50 to-blue-100'
    } flex items-center justify-center p-4`}>
      
      {/* Theme Toggle */}
      <div className="absolute top-6 right-6">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-3 rounded-xl transition-all duration-300 ${
            darkMode 
              ? 'bg-blue-800 hover:bg-blue-700 text-white' 
              : 'bg-white hover:bg-blue-50 text-blue-600 shadow-md border border-blue-100'
          }`}
          aria-label="Toggle theme"
        >
          {darkMode ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          )}
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
            darkMode 
              ? 'bg-white shadow-lg' 
              : 'bg-blue-600 shadow-lg'
          }`}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={darkMode ? '#2563eb' : 'white'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4"></path>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
            </svg>
          </div>
          <h1 className={`text-4xl font-bold mb-2 ${
            darkMode ? 'text-white' : 'text-blue-900'
          }`}>
            TaskGen
          </h1>
          <p className={`text-base ${
            darkMode ? 'text-blue-100' : 'text-blue-700'
          }`}>
            AI-Powered Task Management
          </p>
        </div>

        {/* Login Card */}
        <div className={`rounded-2xl p-8 backdrop-blur-sm transition-all duration-300 ${
          darkMode 
            ? 'bg-white/95 border border-blue-200 shadow-2xl' 
            : 'bg-white border border-blue-200 shadow-xl'
        }`}>
          <div className="space-y-5">
            {/* Email Input */}
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-blue-900' : 'text-blue-900'
              }`}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@company.com"
                className={`w-full px-4 py-3 rounded-xl transition-all duration-200 ${
                  darkMode 
                    ? 'bg-blue-50 border border-blue-300 text-blue-900 placeholder-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20' 
                    : 'bg-blue-50 border border-blue-200 text-blue-900 placeholder-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                } focus:outline-none`}
              />
            </div>

            {/* Password Input */}
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-blue-900' : 'text-blue-900'
              }`}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full px-4 py-3 rounded-xl transition-all duration-200 ${
                  darkMode 
                    ? 'bg-blue-50 border border-blue-300 text-blue-900 placeholder-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20' 
                    : 'bg-blue-50 border border-blue-200 text-blue-900 placeholder-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                } focus:outline-none`}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className={`p-3 rounded-xl flex items-center gap-2 ${
                darkMode 
                  ? 'bg-red-50 border border-red-300 text-red-700' 
                  : 'bg-red-50 border border-red-200 text-red-600'
              }`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className={`w-full py-3.5 rounded-xl font-semibold transition-all duration-200 ${
                darkMode
                  ? 'bg-blue-700 hover:bg-blue-800 text-white shadow-lg shadow-blue-700/30'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30'
              } disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Forgot Password */}
            <div className="text-center">
              <button
                type="button"
                className={`text-sm font-medium transition-colors ${
                  darkMode 
                    ? 'text-blue-700 hover:text-blue-800' 
                    : 'text-blue-600 hover:text-blue-700'
                }`}
              >
                Forgot password?
              </button>
            </div>
          </div>

          {/* Footer Note */}
          <div className={`mt-6 pt-6 border-t text-center text-sm ${
            darkMode 
              ? 'border-blue-200 text-blue-700' 
              : 'border-blue-200 text-blue-600'
          }`}>
            <div className="flex items-center justify-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              Team members only • Contact admin for access
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}