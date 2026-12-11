import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, LockKeyhole, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

export default function PasswordResetFlow({ onBackToLogin }: { onBackToLogin: () => void }) {
  const { t } = useTranslation();
  const [stage, setStage] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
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
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors, isSubmitting: isRequestingReset },
  } = useForm({
    resolver: zodResolver(resetEmailSchema),
    defaultValues: { email: '' },
  });
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors, isSubmitting: isChangingPassword },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: '', password: '', confirmPassword: '' },
  });

  function requestResetCode(values: { email: string }) {
    setEmail(values.email);
    setNotice('');
    setStage('code');
  }

  function submitPasswordReset() {
    setNotice(t('identity.login.resetNotAppliedNotice'));
  }

  return (
    <>
      {stage === 'email' ? (
        <>
          <button
            className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            type="button"
            onClick={onBackToLogin}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t('identity.login.backToLogin')}
          </button>
          <h1 id="cura-login-title">{t('identity.login.resetTitle')}</h1>
          <p className="cura-login__description">{t('identity.login.resetEmailDescription')}</p>
          <form
            className="cura-login__form"
            onSubmit={handleEmailSubmit(requestResetCode)}
            aria-busy={isRequestingReset}
          >
            <label className="cura-login__field">
              <Mail size={17} aria-hidden="true" />
              <span className="sr-only">{t('identity.login.email')}</span>
              <input
                autoComplete="email"
                type="email"
                placeholder={t('identity.login.email')}
                aria-invalid={Boolean(emailErrors.email)}
                aria-describedby={emailErrors.email ? 'reset-email-error' : undefined}
                {...registerEmail('email')}
              />
            </label>
            {emailErrors.email?.message && (
              <p className="cura-login__error" id="reset-email-error">
                {emailErrors.email.message}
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
            onClick={() => setStage('email')}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t('identity.login.backToEmail')}
          </button>
          <h1 id="cura-login-title">{t('identity.login.resetChangeTitle')}</h1>
          <p className="cura-login__description">
            {t('identity.login.resetCodeDescription', { email })}
          </p>
          <p
            className="rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground"
            role="status"
          >
            {t('identity.login.resetPrototypeNotice')}
          </p>
          <form
            className="cura-login__form mt-4"
            onSubmit={handlePasswordSubmit(submitPasswordReset)}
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
                aria-invalid={Boolean(passwordErrors.code)}
                aria-describedby={passwordErrors.code ? 'reset-code-error' : undefined}
                {...registerPassword('code')}
              />
            </label>
            {passwordErrors.code?.message && (
              <p className="cura-login__error" id="reset-code-error">
                {passwordErrors.code.message}
              </p>
            )}

            <label className="cura-login__field">
              <LockKeyhole size={17} aria-hidden="true" />
              <span className="sr-only">{t('identity.login.newPassword')}</span>
              <input
                autoComplete="new-password"
                type="password"
                placeholder={t('identity.login.newPassword')}
                aria-invalid={Boolean(passwordErrors.password)}
                aria-describedby={passwordErrors.password ? 'reset-password-error' : undefined}
                {...registerPassword('password')}
              />
            </label>
            {passwordErrors.password?.message && (
              <p className="cura-login__error" id="reset-password-error">
                {passwordErrors.password.message}
              </p>
            )}

            <label className="cura-login__field">
              <LockKeyhole size={17} aria-hidden="true" />
              <span className="sr-only">{t('identity.login.confirmPassword')}</span>
              <input
                autoComplete="new-password"
                type="password"
                placeholder={t('identity.login.confirmPassword')}
                aria-invalid={Boolean(passwordErrors.confirmPassword)}
                aria-describedby={
                  passwordErrors.confirmPassword ? 'confirm-password-error' : undefined
                }
                {...registerPassword('confirmPassword')}
              />
            </label>
            {passwordErrors.confirmPassword?.message && (
              <p className="cura-login__error" id="confirm-password-error">
                {passwordErrors.confirmPassword.message}
              </p>
            )}

            {notice && (
              <p
                className="rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground"
                role="status"
              >
                {notice}
              </p>
            )}
            <button className="cura-login__submit" type="submit" disabled={isChangingPassword}>
              {t('identity.login.changePassword')}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
        </>
      )}
    </>
  );
}
