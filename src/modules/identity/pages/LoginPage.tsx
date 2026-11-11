import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams, type To } from 'react-router-dom';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { env } from '@/lib/env';
import { useAuthStore } from '@/store/authStore';

type Service = 'jardinage' | 'piscine' | 'nettoyage' | 'manager';

const serviceContent = {
  jardinage: {
    color: 'garden',
    image: '/jardinage-login.png',
    descriptionKey: 'identity.login.gardenDescription',
    visualCaptionKey: 'identity.login.gardenVisualCaption',
  },
  piscine: {
    color: 'pool',
    image: '/piscine-login.jpg',
    descriptionKey: 'identity.login.poolDescription',
    visualCaptionKey: 'identity.login.poolVisualCaption',
  },
  nettoyage: {
    color: 'cleaning',
    image: '/nettoyage-login.png',
    descriptionKey: 'identity.login.cleaningDescription',
    visualCaptionKey: 'identity.login.cleaningVisualCaption',
  },
  manager: {
    color: 'manager',
    image: '/jardinage-login.png',
    descriptionKey: 'identity.login.managerDescription',
    visualCaptionKey: 'identity.login.desktopTagline',
  },
} satisfies Record<
  Service,
  { color: string; image: string; descriptionKey: string; visualCaptionKey: string }
>;

interface LoginPageProps {
  service?: Service;
}

export default function LoginPage({ service = 'jardinage' }: LoginPageProps) {
  const { color, image, descriptionKey, visualCaptionKey } = serviceContent[service];
  const { t } = useTranslation();
  const login = useAuthStore((state) => state.login);
  const sessionTenantCode = useAuthStore((state) => state.tenantCode);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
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
    sessionTenantCode?.trim() ||
    (env.IS_DEV ? env.DEFAULT_TENANT_ID : '');
  const [resetStage, setResetStage] = useState<'login' | 'email' | 'code'>('login');
  const [resetEmail, setResetEmail] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const loginSchema = z.object({
    email: z
      .email({ error: t('identity.login.emailInvalid') })
      .max(255, t('identity.login.emailTooLong')),
    password: z
      .string()
      .min(8, t('identity.login.passwordTooShort'))
      .max(128, t('identity.login.passwordTooLong')),
    rememberMe: z.boolean(),
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });
  const resetEmailSchema = z.object({
    email: z
      .email({ error: t('identity.login.emailInvalid') })
      .max(255, t('identity.login.emailTooLong')),
  });
  const resetPasswordSchema = z
    .object({
      code: z.string().trim().min(1, t('identity.login.resetCodeRequired')),
      password: z
        .string()
        .min(8, t('identity.login.passwordTooShort'))
        .max(128, t('identity.login.passwordTooLong'))
        .regex(/[A-Z]/, t('identity.login.passwordUppercase'))
        .regex(/[a-z]/, t('identity.login.passwordLowercase'))
        .regex(/[0-9]/, t('identity.login.passwordNumber'))
        .regex(/[^A-Za-z0-9]/, t('identity.login.passwordSpecial')),
      confirmPassword: z.string(),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: t('identity.login.passwordsDoNotMatch'),
      path: ['confirmPassword'],
    });
  const {
    register: registerResetEmail,
    handleSubmit: handleResetEmailSubmit,
    formState: { errors: resetEmailErrors, isSubmitting: isRequestingReset },
  } = useForm({
    resolver: zodResolver(resetEmailSchema),
    defaultValues: { email: '' },
  });
  const {
    register: registerResetPassword,
    handleSubmit: handleResetPasswordSubmit,
    formState: { errors: resetPasswordErrors, isSubmitting: isChangingPassword },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', password: '', confirmPassword: '' },
  });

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
      navigate(service === 'manager' ? '/manager/dashboard' : safeReturnTo, { replace: true });
    } catch (loginError) {
      setServerError(
        loginError instanceof Error ? loginError.message : t('identity.login.genericError')
      );
    }
  }

  function openPasswordReset() {
    setResetEmail('');
    setResetNotice('');
    setResetStage('email');
  }

  function requestResetCode(values: { email: string }) {
    setResetEmail(values.email);
    setResetNotice('');
    setResetStage('code');
  }

  function submitPasswordReset() {
    setResetNotice(t('identity.login.resetNotAppliedNotice'));
  }

  return (
    <main
      className={`cura-login cura-login--${color} ${
        service === 'piscine'
          ? 'theme-piscine'
          : service === 'manager'
            ? 'theme-manager'
            : 'theme-jardin'
      }`}
    >
      <section className="cura-login__visual" style={{ backgroundImage: `url("${image}")` }}>
        <div className="cura-login__visual-shade" aria-hidden="true" />
        <svg
          className="cura-login__wave"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 62C190 18 370 10 650 31C930 52 1160 76 1440 62V100H0V62Z" />
        </svg>
        <svg
          className="cura-login__desktop-wave"
          viewBox="0 0 100 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M70 0C58 95 48 195 47 310C45 430 51 535 57 625C61 700 64 760 64 800H100V0Z" />
        </svg>
        <Link className="cura-login__brand" to="/" aria-label={t('identity.login.homeLabel')}>
          <img src="/cura-mark.png" alt="" />
          <span>
            <strong>CURA</strong>
            <small>{t('common.group')}</small>
          </span>
        </Link>
        <p className="cura-login__desktop-eyebrow">{t('identity.login.desktopTagline')}</p>
        <p className="cura-login__tagline">{t('identity.login.tagline')}</p>
        <p className="cura-login__visual-caption">{t(visualCaptionKey)}</p>
      </section>

      <section className="cura-login__panel" aria-labelledby="cura-login-title">
        <div className="cura-login__form-wrap">
          {resetStage === 'login' ? (
            <>
              <h1 id="cura-login-title">{t('identity.login.welcome')}</h1>
              <p className="cura-login__description">{t(descriptionKey)}</p>

              <form
                className="cura-login__form"
                onSubmit={handleSubmit(submitLogin)}
                aria-busy={isSubmitting}
              >
                <label className="cura-login__field">
                  <span className="cura-login__field-caption" aria-hidden="true">
                    {t('identity.login.email')}
                  </span>
                  <Mail size={17} aria-hidden="true" />
                  <span className="sr-only">{t('identity.login.email')}</span>
                  <input
                    autoComplete="username"
                    type="email"
                    placeholder={t('identity.login.email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    {...register('email')}
                  />
                </label>
                {errors.email?.message && (
                  <p className="cura-login__error" id="email-error">
                    {errors.email.message}
                  </p>
                )}

                <label className="cura-login__field">
                  <span className="cura-login__field-caption" aria-hidden="true">
                    {t('identity.login.password')}
                  </span>
                  <LockKeyhole size={17} aria-hidden="true" />
                  <span className="sr-only">{t('identity.login.password')}</span>
                  <input
                    autoComplete="current-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('identity.login.password')}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    {...register('password')}
                  />
                  <button
                    className="cura-login__visibility"
                    type="button"
                    aria-label={
                      showPassword
                        ? t('identity.login.hidePassword')
                        : t('identity.login.showPassword')
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </label>
                {errors.password?.message && (
                  <p className="cura-login__error" id="password-error">
                    {errors.password.message}
                  </p>
                )}

                <div className="cura-login__desktop-options">
                  <label>
                    <input type="checkbox" {...register('rememberMe')} />
                    <span>{t('identity.login.rememberMe')}</span>
                  </label>
                  <button type="button" onClick={openPasswordReset}>
                    {t('identity.login.forgotPassword')}
                  </button>
                </div>

                {serverError && (
                  <p className="cura-login__error" role="alert">
                    {serverError}
                  </p>
                )}

                <button
                  className={`cura-login__submit cura-login__submit--${color}`}
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t('identity.login.submitting') : t('identity.login.submit')}
                  {!isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
                </button>
              </form>

              <p className="cura-login__forgot">
                <button
                  className="text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  type="button"
                  onClick={openPasswordReset}
                >
                  {t('identity.login.forgotPassword')}
                </button>
              </p>
            </>
          ) : resetStage === 'email' ? (
            <>
              <button
                className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                type="button"
                onClick={() => setResetStage('login')}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {t('identity.login.backToLogin')}
              </button>
              <h1 id="cura-login-title">{t('identity.login.resetTitle')}</h1>
              <p className="cura-login__description">{t('identity.login.resetEmailDescription')}</p>
              <form
                className="cura-login__form"
                onSubmit={handleResetEmailSubmit(requestResetCode)}
                aria-busy={isRequestingReset}
              >
                <label className="cura-login__field">
                  <Mail size={17} aria-hidden="true" />
                  <span className="sr-only">{t('identity.login.email')}</span>
                  <input
                    autoComplete="email"
                    type="email"
                    placeholder={t('identity.login.email')}
                    aria-invalid={Boolean(resetEmailErrors.email)}
                    aria-describedby={resetEmailErrors.email ? 'reset-email-error' : undefined}
                    {...registerResetEmail('email')}
                  />
                </label>
                {resetEmailErrors.email?.message && (
                  <p className="cura-login__error" id="reset-email-error">
                    {resetEmailErrors.email.message}
                  </p>
                )}
                <button className="cura-login__submit" type="submit" disabled={isRequestingReset}>
                  {t('identity.login.continueToCode')}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            <>
              <button
                className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                type="button"
                onClick={() => setResetStage('email')}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {t('identity.login.backToEmail')}
              </button>
              <h1 id="cura-login-title">{t('identity.login.resetChangeTitle')}</h1>
              <p className="cura-login__description">
                {t('identity.login.resetCodeDescription', { email: resetEmail })}
              </p>
              <p
                className="rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground"
                role="status"
              >
                {t('identity.login.resetPrototypeNotice')}
              </p>
              <form
                className="cura-login__form mt-4"
                onSubmit={handleResetPasswordSubmit(submitPasswordReset)}
                aria-busy={isChangingPassword}
              >
                <label className="cura-login__field">
                  <Mail size={17} aria-hidden="true" />
                  <span className="sr-only">{t('identity.login.resetCode')}</span>
                  <input
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    type="text"
                    placeholder={t('identity.login.resetCode')}
                    aria-invalid={Boolean(resetPasswordErrors.code)}
                    aria-describedby={resetPasswordErrors.code ? 'reset-code-error' : undefined}
                    {...registerResetPassword('code')}
                  />
                </label>
                {resetPasswordErrors.code?.message && (
                  <p className="cura-login__error" id="reset-code-error">
                    {resetPasswordErrors.code.message}
                  </p>
                )}

                <label className="cura-login__field">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <span className="sr-only">{t('identity.login.newPassword')}</span>
                  <input
                    autoComplete="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder={t('identity.login.newPassword')}
                    aria-invalid={Boolean(resetPasswordErrors.password)}
                    aria-describedby={
                      resetPasswordErrors.password ? 'reset-password-error' : undefined
                    }
                    {...registerResetPassword('password')}
                  />
                  <button
                    className="cura-login__visibility"
                    type="button"
                    aria-label={
                      showNewPassword
                        ? t('identity.login.hidePassword')
                        : t('identity.login.showPassword')
                    }
                    aria-pressed={showNewPassword}
                    onClick={() => setShowNewPassword((visible) => !visible)}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </label>
                {resetPasswordErrors.password?.message && (
                  <p className="cura-login__error" id="reset-password-error">
                    {resetPasswordErrors.password.message}
                  </p>
                )}

                <label className="cura-login__field">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <span className="sr-only">{t('identity.login.confirmPassword')}</span>
                  <input
                    autoComplete="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder={t('identity.login.confirmPassword')}
                    aria-invalid={Boolean(resetPasswordErrors.confirmPassword)}
                    aria-describedby={
                      resetPasswordErrors.confirmPassword ? 'confirm-password-error' : undefined
                    }
                    {...registerResetPassword('confirmPassword')}
                  />
                </label>
                {resetPasswordErrors.confirmPassword?.message && (
                  <p className="cura-login__error" id="confirm-password-error">
                    {resetPasswordErrors.confirmPassword.message}
                  </p>
                )}

                {resetNotice && (
                  <p
                    className="rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground"
                    role="status"
                  >
                    {resetNotice}
                  </p>
                )}
                <button className="cura-login__submit" type="submit" disabled={isChangingPassword}>
                  {t('identity.login.changePassword')}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>
            </>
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
