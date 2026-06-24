import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from './button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div
      role="region"
      className="flex flex-col items-center justify-center p-space-6 border border-dashed border-game-border rounded-radius-lg bg-game-surface/50 text-center max-w-md mx-auto"
    >
      <HelpCircle className="text-game-text-disabled mb-space-3" size={48} />
      <h3 className="text-lg font-bold text-game-text-primary mb-space-1">{title}</h3>
      <p className="text-sm text-game-text-secondary mb-space-4 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
