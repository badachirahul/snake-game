import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  ariaLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  onClick,
  disabled = false,
  isLoading = false,
  children,
  ariaLabel,
  className = '',
  ...props
}) => {
  // Styles based on design system tokens
  const baseStyles = 'inline-flex items-center justify-center font-display font-medium rounded-radius-md transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-game-accent active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';
  
  const variants = {
    primary: 'bg-game-primary hover:bg-emerald-700 text-white border border-transparent',
    secondary: 'bg-game-secondary hover:bg-rose-700 text-white border border-transparent',
    accent: 'bg-game-accent hover:bg-blue-700 text-white border border-transparent',
    danger: 'bg-game-error hover:bg-red-700 text-white border border-transparent',
    ghost: 'bg-transparent hover:bg-game-border text-game-text-primary border border-transparent',
  };

  const sizes = {
    sm: 'px-space-2 py-space-1 text-xs min-h-[36px]',
    md: 'px-space-3 py-space-2 text-sm min-h-[44px]', // touch target size compliant
    lg: 'px-space-4 py-space-3 text-base min-h-[52px]',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      aria-disabled={disabled || isLoading}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-space-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Loading...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
