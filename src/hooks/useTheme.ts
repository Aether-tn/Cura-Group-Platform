import { useSyncExternalStore } from 'react';
import {
  getStoredThemePreference,
  resolveTheme,
  setThemePreference,
  subscribeTheme,
  toggleThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from '@/lib/theme';

function getServerTheme(): ResolvedTheme {
  return 'light';
}

export function useTheme() {
  const resolvedTheme = useSyncExternalStore(subscribeTheme, resolveTheme, getServerTheme);
  const preference = useSyncExternalStore(
    subscribeTheme,
    getStoredThemePreference,
    () => 'light' as ThemePreference
  );

  return {
    preference,
    resolvedTheme,
    isDarkMode: resolvedTheme === 'dark',
    setTheme: setThemePreference,
    toggleTheme: toggleThemePreference,
  };
}
