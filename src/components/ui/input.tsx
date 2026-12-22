import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type InputSize = 'sm' | 'md';
export type InputVariant = 'default' | 'plain';

const choiceTypes = new Set(['checkbox', 'radio']);
const rawTypes = new Set(['hidden', 'file', 'range', 'color']);

export const inputControlClass =
  'w-full min-w-0 rounded-[11px] border border-[var(--ui-input-border,var(--color-border))] bg-[var(--ui-input-bg,var(--color-card))] px-3 text-[var(--ui-input-fg,var(--color-foreground))] outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-muted-foreground focus-visible:border-[var(--ui-input-ring,var(--ui-button-bg,var(--color-primary)))] focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--ui-input-ring,var(--ui-button-bg,var(--color-primary)))_16%,transparent)] disabled:cursor-not-allowed disabled:opacity-60';

const sizeClass: Record<InputSize, string> = {
  sm: 'min-h-9 py-1.5 text-xs',
  md: 'min-h-10 py-2 text-sm',
};

const choiceClass =
  'm-0 h-4 w-4 shrink-0 accent-[var(--ui-button-bg,var(--color-primary))]';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  variant?: InputVariant;
  inputSize?: InputSize;
};

export function inputVariants({
  variant = 'default',
  inputSize = 'md',
  type,
  className,
}: {
  variant?: InputVariant;
  inputSize?: InputSize;
  type?: string;
  className?: string;
} = {}) {
  if (type && rawTypes.has(type)) {
    return className;
  }

  if (type && choiceTypes.has(type)) {
    return cn(choiceClass, className);
  }

  if (variant === 'plain') {
    return cn(
      'w-full min-w-0 border-0 bg-transparent p-0 text-[13px] text-[var(--ui-input-fg,var(--color-foreground))] outline-none placeholder:text-muted-foreground',
      className
    );
  }

  return cn(inputControlClass, sizeClass[inputSize], className);
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, variant = 'default', inputSize = 'md', type, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      type={type}
      className={inputVariants({ variant, inputSize, type, className })}
      {...props}
    />
  );
});

export default Input;
