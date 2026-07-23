import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    
    // Base styles: Flexbox, alignment, transitions, disabled state
    const baseStyles = 'inline-flex items-center justify-center font-medium transition-all focus:outline-none focus:ring-2 focus:ring-brand-primary/50 disabled:opacity-50 disabled:cursor-not-allowed';
    
    // Visual variants
    const variants = {
      primary: 'bg-brand-primary text-white shadow-sm shadow-brand-primary/20 hover:brightness-110 active:scale-[0.98]',
      secondary: 'bg-surface-elevated text-content-primary shadow-sm hover:bg-surface-item hover:shadow active:scale-[0.98]',
      outline: 'bg-transparent text-content-primary border border-border-strong shadow-sm hover:border-brand-primary hover:text-brand-primary active:scale-[0.98]',
      danger: 'bg-status-error text-white shadow-sm hover:brightness-110 active:scale-[0.98]',
      ghost: 'bg-transparent text-content-secondary hover:bg-surface-hover hover:text-content-primary active:scale-[0.98]',
    };

    // Sizing and spacing
    const sizes = {
      sm: 'h-8 px-3 text-xs rounded-md gap-1.5',
      md: 'h-10 px-5 text-sm rounded-lg gap-2',
      lg: 'h-12 px-8 text-base rounded-xl gap-2.5',
      icon: 'h-10 w-10 rounded-lg p-0',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
