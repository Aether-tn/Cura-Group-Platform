import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LandingPage from '@/pages/LandingPage';

const { loginMock, mockAuthState } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  mockAuthState: { tenantCode: 'dev-tenant' as string | null },
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (
    selector: (state: { login: typeof loginMock; tenantCode: string | null }) => unknown
  ) => selector({ login: loginMock, tenantCode: mockAuthState.tenantCode }),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import LoginPage from './LoginPage';

describe('LoginPage', () => {
  beforeEach(() => {
    loginMock.mockReset().mockResolvedValue(undefined);
    mockAuthState.tenantCode = 'dev-tenant';
  });

  it('lets visitors select Nettoyage and continue to its sign-in URL', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /Nettoyage/ }));

    expect(screen.getByRole('link', { name: /Continuer vers Nettoyage/ })).toHaveAttribute(
      'href',
      '/connexion/nettoyage'
    );
  });

  it('keeps the manager and admin dashboard sign-in links separate', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Tableau de bord/ })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /Espace manager/ })).toHaveAttribute(
      'href',
      '/connexion/manager'
    );
  });

  it('uses the tenant from the company link without showing a tenant input', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login?tenant=cura-north']}>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.queryByLabelText('identity.login.tenantCode')).not.toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('identity.login.email'), 'staff@cura.example');
    await user.type(screen.getByPlaceholderText('identity.login.password'), 'StrongPass1!');
    await user.click(screen.getByRole('button', { name: 'identity.login.submit' }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(
        { email: 'staff@cura.example', password: 'StrongPass1!' },
        'cura-north',
        true
      );
    });
  });

  it('uses the configured tenant fallback when no company link is provided', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.queryByLabelText('identity.login.tenantCode')).not.toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('identity.login.email'), 'jardinier@cura.local');
    await user.type(screen.getByPlaceholderText('identity.login.password'), 'TestPass2026!');
    await user.click(screen.getByRole('button', { name: 'identity.login.submit' }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(
        { email: 'jardinier@cura.local', password: 'TestPass2026!' },
        'cura-groupe',
        true
      );
    });
  });

  it('uses cura-groupe instead of a stale session tenant when there is no tenant link', async () => {
    const user = userEvent.setup();
    mockAuthState.tenantCode = 'dev-tenant';
    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('identity.login.email'), 'jardinier@example.com');
    await user.type(screen.getByPlaceholderText('identity.login.password'), 'ChangeMe123!');
    await user.click(screen.getByRole('button', { name: 'identity.login.submit' }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(
        { email: 'jardinier@example.com', password: 'ChangeMe123!' },
        'cura-groupe',
        true
      );
    });
  });

  it('navigates the manager login to the manager dashboard', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/connexion/manager']}>
        <Routes>
          <Route path="/connexion/manager" element={<LoginPage service="manager" />} />
          <Route path="/manager/dashboard" element={<h1>Manager dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('identity.login.email'), 'manager@cura.local');
    await user.type(screen.getByPlaceholderText('identity.login.password'), 'TestPass2026!');
    await user.click(screen.getByRole('button', { name: 'identity.login.submit' }));

    expect(await screen.findByRole('heading', { name: 'Manager dashboard' })).toBeInTheDocument();
    expect(loginMock).toHaveBeenCalledWith(
      { email: 'manager@cura.local', password: 'TestPass2026!' },
      'cura-groupe',
      true
    );
  });

  it('uses session-only login when remember me is unchecked', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login?tenant=cura-north']}>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('identity.login.email'), 'staff@cura.example');
    await user.type(screen.getByPlaceholderText('identity.login.password'), 'StrongPass1!');
    await user.click(screen.getByRole('checkbox', { name: 'identity.login.rememberMe' }));
    await user.click(screen.getByRole('button', { name: 'identity.login.submit' }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith(
        { email: 'staff@cura.example', password: 'StrongPass1!' },
        'cura-north',
        false
      );
    });
  });

  it.each(['jardinage', 'piscine', 'nettoyage'] as const)(
    'shows the prototype password-reset steps for %s sign-in',
    async (service) => {
      const user = userEvent.setup();
      render(
        <MemoryRouter initialEntries={['/login?tenant=cura-north']}>
          <LoginPage service={service} />
        </MemoryRouter>
      );
      expect(screen.getByRole('main')).toHaveClass(
        service === 'piscine' ? 'theme-piscine' : 'theme-jardin'
      );
      if (service === 'piscine') {
        expect(screen.getByRole('button', { name: 'identity.login.submit' })).toHaveClass(
          'cura-login__submit--pool'
        );
      }
      if (service === 'nettoyage') {
        expect(screen.getByRole('main').querySelector('.cura-login__visual')).toHaveStyle({
          backgroundImage: 'url("/nettoyage-login.png")',
        });
      }

      await user.click(screen.getAllByRole('button', { name: 'identity.login.forgotPassword' })[0]);
      expect(
        screen.getByRole('heading', { name: 'identity.login.resetTitle' })
      ).toBeInTheDocument();

      await user.type(screen.getByLabelText('identity.login.email'), 'staff@cura.example');
      await user.click(screen.getByRole('button', { name: 'identity.login.continueToCode' }));
      expect(
        await screen.findByRole('heading', { name: 'identity.login.resetChangeTitle' })
      ).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('identity.login.resetPrototypeNotice');

      await user.type(screen.getByLabelText('identity.login.resetCode'), '123456');
      await user.type(screen.getByLabelText('identity.login.newPassword'), 'StrongPass1!');
      await user.type(screen.getByLabelText('identity.login.confirmPassword'), 'StrongPass1!');
      await user.click(screen.getByRole('button', { name: 'identity.login.changePassword' }));

      expect(await screen.findByText('identity.login.resetNotAppliedNotice')).toBeInTheDocument();
      expect(loginMock).not.toHaveBeenCalled();
    }
  );
});
