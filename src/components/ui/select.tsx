import React from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label: string;
  disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  id,
  value,
  onChange,
  options,
  label,
  disabled = false,
}) => {
  return (
    <div className="flex flex-col gap-space-1 w-full text-left">
      <label
        htmlFor={id}
        className="text-sm font-medium text-game-text-secondary select-none"
      >
        {label}
      </label>
      
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`w-full min-h-[44px] px-space-3 py-space-2 bg-game-surface border rounded-radius-md text-base text-game-text-primary transition-all duration-150 outline-none appearance-none cursor-pointer
            ${disabled ? 'bg-game-border opacity-50 cursor-not-allowed text-game-text-disabled' : 'border-game-border hover:border-game-text-secondary focus:border-game-accent focus:ring-2 focus:ring-game-accent/20'}
          `}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        
        {/* Custom arrow icon */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-space-3 pointer-events-none text-game-text-secondary">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
