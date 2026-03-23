
// /app/theme/ThemeContext.js
import React, { createContext, useState } from 'react';
import { Appearance } from 'react-native';

export const ThemeContext = createContext();

export default function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(Appearance.getColorScheme() === 'dark');

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const theme = {
    dark: isDark,
    colors: isDark ? darkColors : lightColors,
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

const lightColors = {
  background: '#ffffff',
  text: '#000000',
  primary: '#4CAF50',
  card: '#f5f5f5',
};

const darkColors = {
  background: '#121212',
  text: '#ffffff',
  primary: '#66bb6a',
  card: '#1e1e1e',
};