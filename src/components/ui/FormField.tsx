import type { ReactNode } from 'react';

export default function FormField({
  label,
  className,
  labelAsSpan = false,
  children,
}: {
  label: ReactNode;
  className?: string;
  labelAsSpan?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={className}>
      {labelAsSpan ? <span>{label}</span> : label}
      {children}
    </label>
  );
}
