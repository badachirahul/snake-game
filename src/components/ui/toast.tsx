import React, { useEffect, useRef } from 'react';
import { X, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { Button } from './button';

export interface ToastProps {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'warning';
  onClose: (id: string) => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  id,
  message,
  type = 'info',
  onClose,
  duration = 3000,
}) => {
  const timerRef = useRef<number | null>(null);

  const startTimer = () => {
    if (duration > 0) {
      timerRef.current = window.setTimeout(() => {
        onClose(id);
      }, duration);
    }
  };

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    startTimer();
    return clearTimer;
  }, [id, duration]);

  const icons = {
    success: <CheckCircle className="text-game-success" size={20} />,
    info: <Info className="text-game-accent" size={20} />,
    warning: <AlertTriangle className="text-game-warning" size={20} />,
  };

  const borders = {
    success: 'border-l-4 border-game-success',
    info: 'border-l-4 border-game-accent',
    warning: 'border-l-4 border-game-warning',
  };

  return (
    <div
      role={type === 'warning' ? 'alert' : 'status'}
      aria-live={type === 'warning' ? 'assertive' : 'polite'}
      onMouseEnter={clearTimer}
      onMouseLeave={startTimer}
      className={`flex items-center gap-space-3 bg-game-surface border border-game-border rounded-radius-md p-space-3 shadow-shadow-3 max-w-sm transition-all duration-200 animate-slide-in-right ${borders[type]}`}
    >
      <div className="flex-shrink-0">{icons[type]}</div>
      <p className="text-sm font-medium text-game-text-primary flex-1 text-left leading-normal">
        {message}
      </p>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onClose(id)}
        ariaLabel="Close notification"
        className="p-1 rounded-full text-game-text-secondary hover:bg-game-border min-h-[28px] min-w-[28px] flex items-center justify-center"
      >
        <X size={14} />
      </Button>
    </div>
  );
};
