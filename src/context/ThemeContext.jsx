import { createContext, useContext, useState, useEffect } from 'react';

export const themes = {
  dark: {
    name: 'Dark',
    icon: '🌙',
    bg: '#0a0b14',
    bgSecondary: '#111322',
    bgCard: '#1a1d33',
    bgCardHover: '#232744',
    sidebar: '#0d0f1a',
    sidebarBorder: '#1e223a',
    accent1: '#3b82f6', // Premium Blue
    accent2: '#60a5fa', // Light Blue
    accent3: '#93c5fd', // Soft Blue
    accent4: '#1e40af', // Deep Blue
    text: '#f8fafc',
    textMuted: '#94a3b8',
    textLight: '#cbd5e1',
    border: '#1e223a',
    shadow: '0 4px 24px rgba(0,0,0,0.6)',
    chartColors: ['#3b82f6', '#60a5fa', '#93c5fd', '#1e40af', '#38bdf8', '#7dd3fc', '#0ea5e9', '#0284c7'],
  },
  pinterest: {
    name: 'Pinterest',
    icon: '🌸',
    bg: '#fafafa',
    bgSecondary: '#f0f4f8',
    bgCard: '#ffffff',
    bgCardHover: '#f8f0f5',
    sidebar: '#ffffff',
    sidebarBorder: '#e8d5e0',
    accent1: '#e91e8c',
    accent2: '#5ba4cf',
    accent3: '#f4a261',
    accent4: '#57cc99',
    text: '#2d2d2d',
    textMuted: '#888888',
    textLight: '#555555',
    border: '#e8d5e0',
    shadow: '0 4px 20px rgba(233,30,140,0.08)',
    chartColors: ['#e91e8c', '#5ba4cf', '#f4a261', '#57cc99', '#c77dff', '#ff6b6b', '#ffd166', '#06d6a0'],
  },
  soft: {
    name: 'Soft',
    icon: '🌿',
    bg: '#f5f0eb',
    bgSecondary: '#ede8e0',
    bgCard: '#faf7f2',
    bgCardHover: '#f0ebe0',
    sidebar: '#faf7f2',
    sidebarBorder: '#d4c9b8',
    accent1: '#c0694a',
    accent2: '#7d9b76',
    accent3: '#c9956c',
    accent4: '#8b7355',
    text: '#3d3530',
    textMuted: '#8a7968',
    textLight: '#5c5248',
    border: '#d4c9b8',
    shadow: '0 4px 20px rgba(192,105,74,0.1)',
    chartColors: ['#c0694a', '#7d9b76', '#c9956c', '#8b7355', '#b5838d', '#6b9080', '#e07a5f', '#81b29a'],
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('seraxa-theme') || 'dark');
  const theme = themes[mode];

  useEffect(() => {
    localStorage.setItem('seraxa-theme', mode);
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, val]) => {
      if (typeof val === 'string') root.style.setProperty(`--${key}`, val);
    });
    root.setAttribute('data-theme', mode);
  }, [mode, theme]);

  return (
    <ThemeContext.Provider value={{ mode, setMode, theme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
