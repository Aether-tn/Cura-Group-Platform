import { forwardRef } from 'react';
import { cn } from '@/utils/cn';
import { iconGlyphs } from './glyphs';
import type { IconName, IconProps } from './types';

const modeColor: Record<NonNullable<IconProps['mode']>, string | undefined> = {
  auto: undefined,
  light: 'var(--ui-icon-light)',
  dark: 'var(--ui-icon-dark)',
};

export const Icon = forwardRef<SVGSVGElement, IconProps & { name: IconName }>(function Icon(
  {
    name,
    size = 24,
    strokeWidth = 1.8,
    mode = 'auto',
    className,
    color,
    ...props
  },
  ref
) {
  const resolvedColor = color ?? modeColor[mode];

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={resolvedColor ?? 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('ui-icon shrink-0', className)}
      data-icon={name}
      data-icon-mode={mode}
      {...props}
    >
      {iconGlyphs[name]}
    </svg>
  );
});
