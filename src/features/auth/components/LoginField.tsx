import { Input } from '@/components/ui/input';
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { loginCaptionClass, loginFieldClass } from '../loginStyles';

type LoginFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: ReactNode;
  caption?: boolean;
  trailing?: ReactNode;
};

const LoginField = forwardRef<HTMLInputElement, LoginFieldProps>(function LoginField(
  { label, icon, caption = false, trailing, className, ...inputProps },
  ref
) {
  return (
    <label className={loginFieldClass}>
      {caption ? (
        <span className={loginCaptionClass} aria-hidden="true">
          {label}
        </span>
      ) : null}
      {icon}
      <span className="sr-only">{label}</span>
      <Input ref={ref} variant="plain" className={className} {...inputProps} />
      {trailing}
    </label>
  );
});

export default LoginField;
