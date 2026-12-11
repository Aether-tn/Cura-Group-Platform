import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams, type To } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { env } from '@/lib/env';
import { useAuthStore } from '@/store/authStore';
import LoginForm from './components/LoginForm';
import LoginVisual from './components/LoginVisual';
import PasswordResetFlow from './components/PasswordResetFlow';

export default function LoginPage() {
  const { t } = useTranslation();
  const login = useAuthStore((state) => state.login);
  const sessionTenantCode = useAuthStore((state) => state.tenantCode);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [serverError, setServerError] = useState('');
  const returnTo = (location.state as { from?: To } | null)?.from;
  const returnPath = typeof returnTo === 'string' ? returnTo : returnTo?.pathname;
  const safeReturnTo =
    returnTo &&
    returnPath?.startsWith('/') &&
    !returnPath.startsWith('//') &&
    ![
      '/login',
      '/connexion/jardinage',
      '/connexion/piscine',
      '/connexion/nettoyage',
      '/connexion/manager',
    ].includes(returnPath)
      ? returnTo
      : '/dashboard';
  const tenantCode =
    searchParams.get('tenant')?.trim() ||
    (env.IS_DEV ? env.DEFAULT_TENANT_ID : sessionTenantCode?.trim() || '');

  async function submitLogin(values: { email: string; password: string; rememberMe: boolean }) {
    setServerError('');
    if (!tenantCode) {
      setServerError(t('identity.login.tenantLinkMissing'));
      return;
    }

    try {
      await login(
        { email: values.email, password: values.password },
        tenantCode,
        values.rememberMe
      );
      const workerTypeCode = useAuthStore.getState().workerTypeCode;
      const dashboardPath =
        workerTypeCode === 'PROPERTY_MANAGER' ? '/manager/dashboard' : '/dashboard';
      navigate(safeReturnTo === '/dashboard' ? dashboardPath : safeReturnTo, { replace: true });
    } catch (loginError) {
      setServerError(
        loginError instanceof Error ? loginError.message : t('identity.login.genericError')
      );
    }
  }

  return (
    <main className="cura-login cura-login--garden theme-jardin">
      <LoginVisual />
      <section className="cura-login__panel" aria-labelledby="cura-login-title">
        <div className="cura-login__form-wrap">
          {isResetOpen ? (
            <PasswordResetFlow onBackToLogin={() => setIsResetOpen(false)} />
          ) : (
            <LoginForm
              serverError={serverError}
              onForgotPassword={() => {
                setServerError('');
                setIsResetOpen(true);
              }}
              onSubmit={submitLogin}
            />
          )}
        </div>
        <footer className="cura-login__footer">
          <span>© {new Date().getFullYear()} CURA GROUP</span>
          <span aria-hidden="true">·</span>
          <span>{t('identity.login.terms')}</span>
          <span aria-hidden="true">·</span>
          <span>{t('identity.login.privacy')}</span>
        </footer>
      </section>
    </main>
  );
}
