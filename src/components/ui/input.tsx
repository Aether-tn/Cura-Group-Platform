import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

function Input({ id, className, ...props }: InputProps) {
  return (
    <input
      id={id}
      {...props}
      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300 ${className ?? ''}`}
    />
  );
}

export { Input };
