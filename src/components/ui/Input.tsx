import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  inputSize?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, inputSize = 'md', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-content-secondary mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`
              w-full bg-surface-input text-content-primary rounded-xl border border-border-default focus:border-brand-primary focus:ring-1 focus:ring-brand-primary outline-none transition-all
              ${inputSize === 'sm' ? 'px-3 py-1.5 text-sm' : ''}
              ${inputSize === 'md' ? 'px-4 py-2.5 text-base' : ''}
              ${inputSize === 'lg' ? 'px-4 py-3 text-lg' : ''}
              ${error ? 'border-status-error focus:border-status-error focus:ring-status-error' : ''} ${className}`}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-sm text-status-error">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
