/* eslint-disable react/only-export-components */
import { createContext, useContext, useEffect, useCallback } from 'react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../styles/theme';
import GlobalStyles from '../styles/GlobalStyles';
import { useLocalStorage } from '../hooks/useLocalStorage';

const initialAppState = {
  dashboard: {
    widgets: [],
    filters: {},
    summary: [],
  },
  ecommerce: {
    products: [],
    orders: [],
    customers: [],
  },
  payroll: {
    employees: [],
    payrollSummary: {},
  },
  lastUpdated: null,
  syncStatus: 'idle',
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [themePreference, setThemePreference] = useLocalStorage('futurovest_theme', 'dark');
  const [appState, setAppState, removeAppState] = useLocalStorage('futurovest_app_state', initialAppState);

  const isDark = themePreference === 'dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setThemePreference(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, [setThemePreference]);

  const updateAppState = useCallback((updater) => {
    setAppState((prev) => {
      const nextValue = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return nextValue ?? prev;
    });
  }, [setAppState]);

  const hydrateAppState = useCallback((nextState) => {
    setAppState({
      ...initialAppState,
      ...nextState,
      lastUpdated: Date.now(),
      syncStatus: 'synced',
    });
  }, [setAppState]);

  const resetAppState = useCallback(() => {
    removeAppState();
    setAppState(initialAppState);
  }, [removeAppState, setAppState]);

  const activeTheme = { ...theme, isDark };

  return (
    <AppContext.Provider value={{
      isDark,
      toggleTheme,
      appState,
      setAppState,
      updateAppState,
      hydrateAppState,
      resetAppState,
    }}>
      <ThemeProvider theme={activeTheme}>
        <GlobalStyles />
        {children}
      </ThemeProvider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
