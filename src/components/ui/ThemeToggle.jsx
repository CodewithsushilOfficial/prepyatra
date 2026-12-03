'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    let saved = 'dark';
    try {
      saved = localStorage.getItem('prepyatra-theme') || 'dark';
    } catch {
      // Ignore storage errors
    }
    document.documentElement.setAttribute('data-theme', saved);
    setTheme(saved);
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('prepyatra-theme', next);
    } catch {
      // Ignore storage errors
    }
  }

  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-(--line) bg-(--panel) text-(--ink) hover:bg-(--bg-secondary) hover:border-(--pri) transition-colors ${className}`}
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 text-(--sun)" />
      ) : (
        <Moon className="h-4 w-4 text-(--ink)" />
      )}
    </button>
  );
}
