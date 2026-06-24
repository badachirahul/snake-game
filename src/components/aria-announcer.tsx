import React, { useState, useEffect } from 'react';

/**
 * Triggers a screen-reader announcement by dispatching a custom event.
 */
export const announceMessage = (message: string) => {
  const event = new CustomEvent('app-announce', { detail: message });
  window.dispatchEvent(event);
};

export const AriaAnnouncer: React.FC = () => {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const handleAnnounce = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setAnnouncement(customEvent.detail);
    };

    window.addEventListener('app-announce', handleAnnounce);
    return () => {
      window.removeEventListener('app-announce', handleAnnounce);
    };
  }, []);

  return (
    <div
      className="sr-only absolute w-px h-px p-0 -m-px overflow-hidden clip-rect-0 border-0"
      aria-live="assertive"
      aria-atomic="true"
    >
      {announcement}
    </div>
  );
};
export default AriaAnnouncer;
