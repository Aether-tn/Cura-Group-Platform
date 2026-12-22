import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { inputControlClass, type InputSize } from './input';

const sizeClass: Record<InputSize, string> = {
  sm: 'min-h-9 py-1.5 text-xs',
  md: 'min-h-10 py-2 text-sm',
};

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  inputSize?: InputSize;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, inputSize = 'md', ...props },
  ref
) {
  return (
    <select
      ref={ref}
      className={cn(inputControlClass, sizeClass[inputSize], className)}
      {...props}
    />
  );
});

export default Select;
