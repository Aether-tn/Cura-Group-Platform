import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LandingPage from '@/pages/landing/LandingPage';

const { loginMock, mockAuthState, getAuthStateMock } = vi.hoisted(() => ({
  loginMock: vi.fn(),
  mockAuthState: {
    tenantCode: 'dev-tenant' as string | null,
    workerTypeCode: 'MAINTENANCE_STAFF' as string | null,
  },
  getAuthStateMock: vi.fn(() => ({
    workerTypeCode: mockAuthState.workerTypeCode,
  })),
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: Object.assign(
    (selector: (state: { login: typeof loginMock; tenantCode: string | null }) => unknown) =>
      selector({ login: loginMock, tenantCode: mockAuthState.tenantCode }),
    { getState: getAuthStateMock }
  ),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import LoginPage from './LoginPage';

describe('LoginPage', () => {
  beforeEach(() => {
    loginMock.mockReset().mockResolvedValue(undefined);
    mockAuthState.tenantCode = 'dev-tenant';
    mockAuthState.workerTypeCode = 'MAINTENANCE_STAFF';
    getAuthStateMock.mockClear();
  });

  it('shows only one temporary login action that opens the shared login page', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    const loginActions = screen.getAllByRole('link');
    expect(loginActions).toHaveLength(1);
    expect(loginActions[0]).toHaveAccessibleName(/Connexion temporaire/);
    expect(loginActions[0]).toHaveAttribute('href', '/login');
    expect(screen.queryAllByRole('button')).toHaveLength(0);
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

  it('routes to the manager dashboard from the token worker type', async () => {
    const user = userEvent.setup();
    mockAuthState.workerTypeCode = 'PROPERTY_MANAGER';
    render(
      <MemoryRouter initialEntries={['/connexion/manager']}>
        <Routes>
          <Route path="/connexion/manager" element={<LoginPage />} />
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

  it('routes non-manager token types to the shared dashboard dispatcher', async () => {
    const user = userEvent.setup();
    mockAuthState.workerTypeCode = 'ADMINISTRATOR';
    render(
      <MemoryRouter initialEntries={['/connexion/piscine']}>
        <Routes>
          <Route path="/connexion/piscine" element={<LoginPage />} />
          <Route path="/dashboard" element={<h1>Shared dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('identity.login.email'), 'admin@cura.local');
    await user.type(screen.getByPlaceholderText('identity.login.password'), 'TestPass2026!');
    await user.click(screen.getByRole('button', { name: 'identity.login.submit' }));

    expect(await screen.findByRole('heading', { name: 'Shared dashboard' })).toBeInTheDocument();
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

  it('shows the prototype password-reset steps in the universal login', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/connexion/nettoyage?tenant=cura-north']}>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('main')).toHaveClass('theme-jardin');
    await user.click(screen.getAllByRole('button', { name: 'identity.login.forgotPassword' })[0]);
    expect(screen.getByRole('heading', { name: 'identity.login.resetTitle' })).toBeInTheDocument();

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
  });
});
