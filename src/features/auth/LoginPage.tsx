import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams, type To } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { env } from '@/lib/env';
import { useAuthStore } from '@/app/store';
import { getWorkerDashboardCode } from '@/utils/workerDashboard';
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
      const { workerTypeCode, serviceCodes } = useAuthStore.getState();
      const dashboardPath =
        workerTypeCode === 'PROPERTY_MANAGER'
          ? '/manager/dashboard'
          : getWorkerDashboardCode(workerTypeCode, serviceCodes ?? [])
            ? '/worker/dashboard'
            : '/dashboard';
      navigate(safeReturnTo === '/dashboard' ? dashboardPath : safeReturnTo, { replace: true });
    } catch (loginError) {
      setServerError(
        loginError instanceof Error ? loginError.message : t('identity.login.genericError')
      );
    }
  }

  return (
    <main className="theme-jardin flex min-h-svh flex-col bg-white font-['Plus_Jakarta_Sans',sans-serif] text-[#0a2e1f] min-[900px]:flex-row min-[900px]:overflow-hidden">
      <LoginVisual />
      <section
        className="grid min-h-[calc(100svh-clamp(220px,34svh,340px))] flex-1 place-items-center bg-white px-6 py-[clamp(18px,3vh,32px)] max-[760px]:min-h-[calc(100svh-clamp(250px,40svh,340px))] max-[760px]:place-items-start max-[760px]:px-6 max-[760px]:pt-7 max-[760px]:pb-5 min-[900px]:relative min-[900px]:min-h-svh min-[900px]:p-[clamp(32px,5vw,80px)] max-[760px]:max-h-[720px]:min-h-[calc(100svh-205px)] max-[760px]:max-h-[720px]:px-6 max-[760px]:max-h-[720px]:py-3 max-[760px]:max-h-[620px]:min-h-[calc(100svh-178px)] max-[760px]:max-h-[620px]:py-[9px]"
        aria-labelledby="cura-login-title"
      >
        <div className="w-[min(100%,440px)] min-[900px]:w-[min(100%,380px)] [&_h1]:m-0 [&_h1]:text-[clamp(32px,4vw,42px)] [&_h1]:leading-[1.1] [&_h1]:font-semibold [&_h1]:tracking-[-0.055em] [&_h1]:text-[#0a2e1f] min-[900px]:[&_h1]:text-[clamp(28px,2.4vw,34px)]">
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
        <footer className="absolute right-6 bottom-[clamp(22px,6vh,48px)] left-6 hidden flex-wrap justify-center gap-[5px] text-center text-[9px] text-[#5f6b66] min-[900px]:flex">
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
