import React from 'react';

interface InputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  error?: string;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  id,
  value,
  onChange,
  placeholder,
  label,
  error,
  disabled = false,
  maxLength = 15,
  className = '',
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const hasError = !!error;

  return (
    <div className={`flex flex-col gap-space-1 w-full text-left ${className}`}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-game-text-secondary select-none"
      >
        {label}
        <span className="text-game-error ml-0.5" aria-hidden="true">*</span>
      </label>
      
      <div className="relative">
        <input
          id={id}
          type="text"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          aria-required="true"
          className={`w-full min-h-[44px] px-space-3 py-space-2 bg-game-surface border rounded-radius-md text-base text-game-text-primary transition-all duration-150 outline-none
            ${disabled ? 'bg-game-border opacity-50 cursor-not-allowed text-game-text-disabled' : 'hover:border-game-text-secondary focus:border-game-accent focus:ring-2 focus:ring-game-accent/20'}
            ${hasError ? 'border-game-error focus:border-game-error focus:ring-game-error/20 animate-shake' : 'border-game-border'}
          `}
        />
      </div>
      
      {hasError && (
        <span
          id={`${id}-error`}
          className="text-xs font-medium text-game-error"
          role="alert"
        >
          {error}
        </span>
      )}
    </div>
  );
};
