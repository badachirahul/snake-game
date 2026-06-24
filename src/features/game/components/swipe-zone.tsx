import React, { useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import type { Direction } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';

interface SwipeZoneProps {
  onSwipe: (direction: Direction) => void;
  children: React.ReactNode;
}

export const SwipeZone: React.FC<SwipeZoneProps> = ({ onSwipe, children }) => {
  const { settings } = useSettings();
  const [visualRipple, setVisualRipple] = useState<{ x: number; y: number; dir: string } | null>(null);

  // Trigger temporary visual swipe indicator
  const triggerVisualFeedback = (x: number, y: number, dir: string) => {
    setVisualRipple({ x, y, dir });
    setTimeout(() => setVisualRipple(null), 300);
  };

  const handlers = useSwipeable({
    onSwiped: (eventData) => {
      if (settings.controlType !== 'swipe') return;
      
      const swipeDir = eventData.dir;
      let mappedDir: Direction | null = null;
      
      switch (swipeDir) {
        case 'Up':
          mappedDir = 'UP';
          break;
        case 'Down':
          mappedDir = 'DOWN';
          break;
        case 'Left':
          mappedDir = 'LEFT';
          break;
        case 'Right':
          mappedDir = 'RIGHT';
          break;
      }

      if (mappedDir) {
        onSwipe(mappedDir);
        
        // Grab coordinates of swipe end to trigger a ripple effect
        const touches = 'changedTouches' in eventData.event ? (eventData.event as TouchEvent).changedTouches : null;
        if (touches && touches.length > 0) {
          const rect = (eventData.event.currentTarget as HTMLElement).getBoundingClientRect();
          const x = touches[0].clientX - rect.left;
          const y = touches[0].clientY - rect.top;
          triggerVisualFeedback(x, y, swipeDir);
        }
      }
    },
    // Prevent default scrolling only when swipe controls are active
    preventScrollOnSwipe: settings.controlType === 'swipe',
    trackMouse: true,
  });

  return (
    <div {...handlers} className="w-full h-full relative cursor-grab active:cursor-grabbing select-none">
      {children}
      
      {/* Visual Ripple Overlay for touch gestures */}
      {visualRipple && (
        <div 
          className="absolute h-8 w-8 rounded-full bg-game-accent/20 border border-game-accent/40 pointer-events-none flex items-center justify-center animate-ping z-20"
          style={{ left: visualRipple.x - 16, top: visualRipple.y - 16 }}
        >
          <span className="text-[10px] text-game-accent font-bold font-mono">
            {visualRipple.dir === 'Up' && '↑'}
            {visualRipple.dir === 'Down' && '↓'}
            {visualRipple.dir === 'Left' && '←'}
            {visualRipple.dir === 'Right' && '→'}
          </span>
        </div>
      )}
    </div>
  );
};
export default SwipeZone;
