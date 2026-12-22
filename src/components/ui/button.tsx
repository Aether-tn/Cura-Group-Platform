import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'icon'
  | 'nav'
  | 'tab'
  | 'link'
  | 'plain';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const baseClass =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[11px] font-semibold whitespace-nowrap transition-[transform,box-shadow,background-color,border-color,color,filter,opacity] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgb(17_17_17_/_12%)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-button-bg,var(--color-primary))] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none';

const variantClass: Record<ButtonVariant, string> = {
  primary:
    'border border-transparent bg-[var(--ui-button-bg,var(--color-primary))] text-[var(--ui-button-fg,#ffffff)] hover:brightness-105',
  secondary: 'border border-border bg-card text-foreground hover:bg-muted',
  ghost:
    'border-0 bg-transparent text-muted-foreground shadow-none hover:translate-y-0 hover:bg-muted hover:text-foreground hover:shadow-none',
  danger: 'border border-destructive/30 bg-card text-destructive hover:bg-destructive/10',
  icon: 'h-10 w-10 shrink-0 rounded-full border border-border bg-card p-0 text-foreground hover:bg-muted',
  nav: 'w-full justify-start rounded-[11px] border-0 bg-transparent px-3 py-2.5 text-start text-xs font-semibold text-muted-foreground shadow-none hover:translate-y-0 hover:bg-muted hover:text-foreground hover:shadow-none aria-[current=page]:bg-muted aria-[current=page]:text-foreground',
  tab: 'min-h-10 shrink-0 rounded-none border-0 border-b-2 border-transparent bg-transparent px-3 text-sm text-muted-foreground shadow-none hover:translate-y-0 hover:text-foreground hover:shadow-none aria-selected:border-[var(--ui-button-bg,var(--color-primary))] aria-selected:text-foreground',
  link: 'h-auto min-h-0 rounded-none border-0 bg-transparent p-0 text-[var(--ui-button-bg,var(--color-primary))] shadow-none hover:translate-y-0 hover:underline hover:underline-offset-[3px] hover:shadow-none',
  plain:
    'rounded-none border-0 bg-transparent p-0 font-[inherit] shadow-none hover:translate-y-0 hover:shadow-none active:scale-100',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-2.5 text-[11px]',
  md: 'min-h-10 px-3.5 text-sm',
  lg: 'min-h-12 px-4 text-sm',
  icon: 'h-10 w-10 p-0',
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  const resolvedSize = variant === 'icon' ? 'icon' : size;
  const skipSize =
    variant === 'plain' || variant === 'link' || variant === 'nav' || variant === 'tab';

  return cn(
    variant === 'plain' ? variantClass.plain : baseClass,
    variant !== 'plain' && variantClass[variant],
    !skipSize && sizeClass[resolvedSize],
    className
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', ...props },
  ref
) {
  return (
    <button ref={ref} className={buttonVariants({ variant, size, className })} {...props} />
  );
});

export default Button;
