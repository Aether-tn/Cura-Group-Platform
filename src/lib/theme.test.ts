import { beforeEach, describe, expect, it } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  getStoredThemePreference,
  resolveTheme,
  setThemePreference,
  toggleThemePreference,
} from './theme';

describe('theme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = '';
  });

  it('defaults to the light theme', () => {
    expect(getStoredThemePreference()).toBe('light');
    expect(resolveTheme()).toBe('light');
    expect(applyTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('persists dark mode and applies it to the document', () => {
    setThemePreference('dark');

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });

  it('toggles between light and dark', () => {
    expect(toggleThemePreference()).toBe('dark');
    expect(toggleThemePreference()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
