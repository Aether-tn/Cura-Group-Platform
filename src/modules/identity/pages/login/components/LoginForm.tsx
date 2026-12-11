import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  serverError: string;
  onForgotPassword: () => void;
  onSubmit: SubmitHandler<LoginFormValues>;
}

export default function LoginForm({ serverError, onForgotPassword, onSubmit }: LoginFormProps) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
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
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  return (
    <>
      <h1 id="cura-login-title">{t('identity.login.welcome')}</h1>
      <p className="cura-login__description">{t('identity.login.gardenDescription')}</p>
      <form className="cura-login__form" onSubmit={handleSubmit(onSubmit)} aria-busy={isSubmitting}>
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
              showPassword ? t('identity.login.hidePassword') : t('identity.login.showPassword')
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
          <button type="button" onClick={onForgotPassword}>
            {t('identity.login.forgotPassword')}
          </button>
        </div>

        {serverError && (
          <p className="cura-login__error" role="alert">
            {serverError}
          </p>
        )}

        <button
          className="cura-login__submit cura-login__submit--garden"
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
          onClick={onForgotPassword}
        >
          {t('identity.login.forgotPassword')}
        </button>
      </p>
    </>
  );
}
