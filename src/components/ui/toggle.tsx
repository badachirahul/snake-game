import React from 'react';

interface ToggleProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

export const Toggle: React.FC<ToggleProps> = ({
  id,
  checked,
  onChange,
  label,
  disabled = false,
}) => {
  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  return (
    <div className="flex items-center justify-between py-space-2 w-full select-none">
      <label
        htmlFor={id}
        className={`text-base font-medium cursor-pointer ${
          disabled ? 'text-game-text-disabled cursor-not-allowed' : 'text-game-text-primary'
        }`}
        onClick={handleToggle}
      >
        {label}
      </label>
      
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
        disabled={disabled}
        onClick={handleToggle}
        className={`relative inline-flex h-[28px] w-[50px] shrink-0 cursor-pointer rounded-radius-pill border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-game-accent focus:ring-offset-2
          ${checked ? 'bg-game-primary' : 'bg-game-border'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-95'}
        `}
      >
        <span
          className={`pointer-events-none inline-block h-[24px] w-[24px] transform rounded-radius-pill bg-white shadow-shadow-1 ring-0 transition-transform duration-200 ease-in-out
            ${checked ? 'translate-x-[22px]' : 'translate-x-0'}
          `}
        />
      </button>
    </div>
  );
};
