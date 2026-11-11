import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RouteLoadingSkeleton from './RouteLoadingSkeleton';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('RouteLoadingSkeleton', () => {
  it.each(['application', 'authentication'] as const)(
    'announces %s loading accessibly',
    (variant) => {
      render(<RouteLoadingSkeleton variant={variant} />);

      expect(screen.getByRole('status', { name: 'common.loading' })).toHaveAttribute(
        'aria-busy',
        'true'
      );
      expect(screen.getByText('common.loading')).toHaveClass('sr-only');
      expect(document.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
    }
  );

  it('keeps individual application placeholders hidden from assistive technology', () => {
    render(<RouteLoadingSkeleton variant="application" />);

    const decorativePlaceholder = document.querySelector('[data-slot="skeleton"]');
    expect(decorativePlaceholder).toHaveAttribute('aria-hidden', 'true');
    expect(within(screen.getByRole('status')).queryAllByRole('heading')).toHaveLength(0);
  });
});
