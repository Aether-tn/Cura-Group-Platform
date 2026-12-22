import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './ThemeToggle';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('switches the document into dark mode', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole('switch', { name: 'common.darkMode' }));

    expect(screen.getByRole('switch', { name: 'common.darkMode' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
