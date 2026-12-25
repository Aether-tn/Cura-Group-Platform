import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, ArrowIcon } from '@/components/ui/icons';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import LoginField from './LoginField';
import { Button } from '@/components/ui/button';
import { loginDescriptionClass, loginErrorClass, loginFormClass } from '../loginStyles';
import { Input } from '@/components/ui/input';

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
      <p className={loginDescriptionClass}>{t('identity.login.gardenDescription')}</p>
      <form className={loginFormClass} onSubmit={handleSubmit(onSubmit)} aria-busy={isSubmitting}>
        <LoginField
          caption
          label={t('identity.login.email')}
          icon={<MailIcon size={17} aria-hidden="true" />}
          autoComplete="username"
          type="email"
          placeholder={t('identity.login.email')}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...register('email')}
        />
        {errors.email?.message && (
          <p className={loginErrorClass} id="email-error">
            {errors.email.message}
          </p>
        )}

        <LoginField
          caption
          label={t('identity.login.password')}
          icon={<LockIcon size={17} aria-hidden="true" />}
          autoComplete="current-password"
          type={showPassword ? 'text' : 'password'}
          placeholder={t('identity.login.password')}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          trailing={
            <Button
              variant="ghost" size="icon" className="h-8 w-8 rounded-full"
              type="button"
              aria-label={
                showPassword ? t('identity.login.hidePassword') : t('identity.login.showPassword')
              }
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </Button>
          }
          {...register('password')}
        />
        {errors.password?.message && (
          <p className={loginErrorClass} id="password-error">
            {errors.password.message}
          </p>
        )}

        <div className="mt-[-7px] hidden items-center justify-between gap-3 text-[10px] min-[900px]:flex">
          <label className="inline-flex cursor-pointer items-center gap-[7px] text-[#5f6b66]">
            <Input
              className="m-0 h-[13px] w-[13px] accent-[#12614f]"
              type="checkbox"
              {...register('rememberMe')}
            />
            <span>{t('identity.login.rememberMe')}</span>
          </label>
          <Button
            variant="link"
            type="button"
            onClick={onForgotPassword}
          >
            {t('identity.login.forgotPassword')}
          </Button>
        </div>

        {serverError && (
          <p className={loginErrorClass} role="alert">
            {serverError}
          </p>
        )}

        <Button variant="primary" size="lg" className="w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('identity.login.submitting') : t('identity.login.submit')}
          {!isSubmitting && <ArrowIcon size={17} aria-hidden="true" />}
        </Button>
      </form>

      <p className="mt-2.5 mb-3.5 text-center text-[12px] text-[#5f6b66] min-[900px]:hidden">
        <Button
          variant="link"
          type="button"
          onClick={onForgotPassword}
        >
          {t('identity.login.forgotPassword')}
        </Button>
      </p>
    </>
  );
}
