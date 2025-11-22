// lib/theme.ts or utils/theme.ts

export const getTaskGenTheme = (darkMode: boolean) => {
  return {
    // Page backgrounds
    pageBg: darkMode 
      ? 'bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900' 
      : 'bg-gradient-to-br from-white via-blue-50 to-blue-100',
    
    // Card backgrounds
    cardBg: darkMode ? 'bg-white/95' : 'bg-white',
    
    // Input backgrounds
    inputBg: darkMode ? 'bg-blue-50' : 'bg-blue-50',
    
    // Text colors
    textPrimary: darkMode ? 'text-blue-900' : 'text-blue-900',
    textSecondary: darkMode ? 'text-blue-700' : 'text-blue-700',
    textTertiary: darkMode ? 'text-blue-600' : 'text-blue-600',
    
    // Borders
    border: darkMode ? 'border-blue-200' : 'border-blue-200',
    borderStyle: 'border',
    focusBorder: darkMode ? 'focus:border-blue-600' : 'focus:border-blue-500',
    
    // Buttons
    primaryBtn: darkMode 
      ? 'bg-blue-700 text-white hover:bg-blue-800' 
      : 'bg-blue-600 text-white hover:bg-blue-700',
    secondaryBtn: darkMode 
      ? 'bg-blue-100 text-blue-900 hover:bg-blue-200' 
      : 'bg-blue-100 text-blue-900 hover:bg-blue-200',
    dangerBtn: 'bg-red-500 text-white hover:bg-red-600',
    
    // Theme toggle button
    themeToggleBtn: darkMode
      ? 'bg-blue-800 hover:bg-blue-700 text-white'
      : 'bg-white hover:bg-blue-50 text-blue-600 shadow-md border border-blue-100',
    
    // Priority colors
    priorityHigh: 'bg-red-100 text-red-700 border border-red-200',
    priorityMedium: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    priorityLow: 'bg-green-100 text-green-700 border border-green-200',
    
    // Status colors
    statusNotStarted: 'bg-gray-100 text-gray-700 border border-gray-200',
    statusInProgress: 'bg-blue-100 text-blue-700 border border-blue-200',
    statusDelayed: 'bg-orange-100 text-orange-700 border border-orange-200',
    statusDone: 'bg-green-100 text-green-700 border border-green-200',
    
    // Progress bar
    progressBg: 'bg-blue-100',
    progressFill: 'bg-blue-600',
    
    // Placeholder
    placeholder: 'placeholder-blue-400',
    
    // Icon colors
    iconPrimary: darkMode ? '#2563eb' : 'white',
    iconSecondary: darkMode ? 'white' : '#2563eb',
  };
};