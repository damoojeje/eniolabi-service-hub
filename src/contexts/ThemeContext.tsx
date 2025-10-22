'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {}
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light')
  const [mounted, setMounted] = useState(false)

  // Load theme from localStorage on mount (client-side only)
  useEffect(() => {
    try {
      const root = document.documentElement;
      const forceDark = root.classList.contains('force-dark');
      const savedTheme = localStorage.getItem('theme') as Theme;
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = savedTheme || (forceDark ? 'dark' : (systemPrefersDark ? 'dark' : 'light'));
      
      setTheme(initialTheme);
      
      // Apply theme immediately and force a re-render
      if (initialTheme === 'dark' || forceDark) {
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
        root.style.setProperty('color-scheme', 'dark');
      } else {
        root.classList.remove('dark');
        root.setAttribute('data-theme', 'light');
        root.style.setProperty('color-scheme', 'light');
      }
    } catch (error) {
      // Fallback to dark theme if localStorage is not available
      const root = document.documentElement;
      setTheme('dark');
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.setProperty('color-scheme', 'dark');
    }
    setMounted(true);
  }, [])

  // Update localStorage and document class when theme changes (client-side only)
  useEffect(() => {
    if (!mounted) return;
    
    try {
      const root = document.documentElement;
      const forceDark = root.classList.contains('force-dark');
      
      localStorage.setItem('theme', theme);
      
      if (theme === 'dark' || forceDark) {
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
        root.style.setProperty('color-scheme', 'dark');
      } else {
        root.classList.remove('dark');
        root.setAttribute('data-theme', 'light');
        root.style.setProperty('color-scheme', 'light');
      }
    } catch (error) {
      // Ignore errors if localStorage or document is not available
      console.warn('Theme update failed:', error);
    }
  }, [theme, mounted])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <ThemeContext.Provider value={{ theme: 'light', setTheme: () => {}, toggleTheme: () => {} }}>
        {children}
      </ThemeContext.Provider>
    )
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  return context
}