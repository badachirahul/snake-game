import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
  disabled?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  onClick,
  className = '',
  disabled = false,
  ...props
}) => {
  const isInteractive = !!onClick && !disabled;
  
  const baseStyles = 'bg-game-surface border border-game-border rounded-radius-lg p-space-4 transition-all duration-150 shadow-shadow-1';
  
  const interactiveStyles = isInteractive
    ? 'cursor-pointer hover:-translate-y-1 hover:shadow-shadow-2 focus-within:ring-2 focus-within:ring-game-accent focus:outline-none active:scale-[0.99]'
    : '';

  const disabledStyles = disabled ? 'opacity-50 pointer-events-none' : '';

  return (
    <div
      onClick={isInteractive ? onClick : undefined}
      role={isInteractive ? 'button' : 'region'}
      tabIndex={isInteractive ? 0 : undefined}
      aria-disabled={disabled || undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e as any);
              }
            }
          : undefined
      }
      className={`${baseStyles} ${interactiveStyles} ${disabledStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
