import React, {createContext, useContext, useState, useEffect} from 'react';
import {Appearance} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from '../../shared/constants/AppConstants';

const ThemeContext = createContext({
  mode: 'light',
  setMode: () => {},
  toggleMode: () => {},
});

export const ThemeProvider = ({children}) => {
  const [mode, setMode] = useState('light');

  useEffect(() => {
    const hydrateTheme = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
        if (savedMode === 'light' || savedMode === 'dark') {
          setMode(savedMode);
          return;
        }

        const colorScheme = Appearance.getColorScheme();
        setMode(colorScheme === 'dark' ? 'dark' : 'light');
      } catch {
        setMode('light');
      }
    };

    hydrateTheme();
  }, []);

  const setThemeMode = newMode => {
    setMode(newMode);
    AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, newMode).catch(() => {});
  };

  const toggleMode = () => setThemeMode(mode === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{mode, setMode: setThemeMode, toggleMode}}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemeMode = () => useContext(ThemeContext);
