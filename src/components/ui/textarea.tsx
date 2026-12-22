import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { inputControlClass, type InputSize } from './input';

const sizeClass: Record<InputSize, string> = {
  sm: 'min-h-[4.5rem] py-1.5 text-xs',
  md: 'min-h-[5.5rem] py-2 text-sm',
};

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  inputSize?: InputSize;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, inputSize = 'md', ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      className={cn(inputControlClass, sizeClass[inputSize], 'resize-y', className)}
      {...props}
    />
  );
});

export default Textarea;
