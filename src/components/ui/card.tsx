import {
  forwardRef,
  type FormHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cn } from '@/utils/cn';

export type CardElement = 'div' | 'article' | 'section' | 'nav' | 'form' | 'ul';
export type CardVariant = 'default' | 'plain';

const variantClass: Record<CardVariant, string> = {
  default:
    'rounded-[14px] border border-[var(--ui-card-border,var(--color-border))] bg-[var(--ui-card-bg,var(--color-card))] text-[var(--ui-card-fg,var(--color-card-foreground))] shadow-[var(--ui-card-shadow,var(--shadow-card))]',
  plain: 'rounded-none border-0 bg-transparent shadow-none',
};

export function cardVariants({
  variant = 'default',
  className,
}: {
  variant?: CardVariant;
  className?: string;
} = {}) {
  return cn(variantClass[variant], className);
}

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'onSubmit'> & {
  as?: CardElement;
  variant?: CardVariant;
  onSubmit?: FormHTMLAttributes<HTMLFormElement>['onSubmit'];
};

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as = 'div', variant = 'default', className, ...props },
  ref
) {
  const classes = cardVariants({ variant, className });
  const { onSubmit, ...elementProps } = props;

  if (as === 'article') {
    return <article ref={ref as Ref<HTMLElement>} className={classes} {...elementProps} />;
  }
  if (as === 'section') {
    return <section ref={ref as Ref<HTMLElement>} className={classes} {...elementProps} />;
  }
  if (as === 'nav') {
    return <nav ref={ref as Ref<HTMLElement>} className={classes} {...elementProps} />;
  }
  if (as === 'form') {
    return (
      <form ref={ref as Ref<HTMLFormElement>} className={classes} onSubmit={onSubmit} {...elementProps} />
    );
  }
  if (as === 'ul') {
    return <ul ref={ref as Ref<HTMLUListElement>} className={classes} {...elementProps} />;
  }

  return <div ref={ref as Ref<HTMLDivElement>} className={classes} {...elementProps} />;
});

function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-1', className)}>{children}</div>;
}

function CardContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn('m-0 text-lg font-semibold tracking-tight', className)}>{children}</h2>;
}

function CardDescription({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('m-0 text-sm text-muted-foreground', className)}>{children}</p>;
}

export { CardHeader, CardContent, CardTitle, CardDescription };
export default Card;
