'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { darkQuery, themeKey } from '../lib/theme';

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(darkQuery);
    const root = document.documentElement;
    function sync() {
      setDark(root.dataset.theme ? root.dataset.theme === 'dark' : media.matches);
    }
    function storageChanged(event) {
      if (event.key !== null && event.key !== themeKey) return;
      if (event.newValue === 'dark' || event.newValue === 'light') root.dataset.theme = event.newValue;
      else delete root.dataset.theme;
      sync();
    }
    sync();
    media.addEventListener('change', sync);
    window.addEventListener('storage', storageChanged);
    return () => {
      media.removeEventListener('change', sync);
      window.removeEventListener('storage', storageChanged);
    };
  }, []);

  function toggle() {
    const root = document.documentElement;
    const current = root.dataset.theme ?? (window.matchMedia(darkQuery).matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    setDark(next === 'dark');
    try { localStorage.setItem(themeKey, next); } catch { /* Keep this tab's choice in memory. */ }
  }

  return <button className="theme-toggle" type="button" role="switch" aria-label="Dark theme"
    aria-checked={dark} title={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggle}>
    <Sun size={15} aria-hidden="true"/><Moon size={15} aria-hidden="true"/>
  </button>;
}
