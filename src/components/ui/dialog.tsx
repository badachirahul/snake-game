import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from './button';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      previousFocus.current = document.activeElement as HTMLElement;
      window.addEventListener('keydown', handleKeyDown);
      
      // Basic focus trapping: focus the modal container on open
      if (dialogRef.current) {
        dialogRef.current.focus();
      }
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocus.current) {
        previousFocus.current.focus();
      }
    };
  }, [isOpen, onClose]);

  // Trap focus cycle
  const handleTabTrap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;

    const focusables = dialogRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;

    const firstElement = focusables[0] as HTMLElement;
    const lastElement = focusables[focusables.length - 1] as HTMLElement;

    if (e.shiftKey) {
      // Shift + Tab -> cycle to end
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      // Tab -> cycle to start
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-space-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={handleTabTrap}
        className="relative bg-game-surface border border-game-border rounded-radius-lg shadow-shadow-4 w-full max-w-md max-h-[90vh] overflow-y-auto z-10 flex flex-col focus:outline-none animate-scale-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-space-4 py-space-3 border-b border-game-border">
          <h2 id="dialog-title" className="text-xl font-bold text-game-text-primary">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            ariaLabel="Close dialog"
            className="p-1 rounded-full text-game-text-secondary hover:bg-game-border min-h-[32px] min-w-[32px] flex items-center justify-center"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Content */}
        <div className="px-space-4 py-space-4 flex-1 text-game-text-secondary text-base text-left">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-space-4 py-space-3 border-t border-game-border flex justify-end gap-space-2 bg-game-background/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// Also export as Modal to be fully compliant with both naming conventions
export const Modal = Dialog;
