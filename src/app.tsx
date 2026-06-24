import React from 'react';
import { BrowserRouter } from 'react-router-dom';

// Providers
import { UserSessionProvider } from './context/UserSessionContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/theme-context';
import { AudioProvider } from './context/audio-context';
import { LeaderboardProvider } from './context/LeaderboardContext';
import { ToastProvider } from './context/ToastContext';

// Components
import { AriaAnnouncer } from './components/aria-announcer';

// Routing
import { AppRoutes } from './routes';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <ThemeProvider>
          <AudioProvider>
            <UserSessionProvider>
              <ToastProvider>
                <LeaderboardProvider>
                  <AppRoutes />
                  <AriaAnnouncer />
                </LeaderboardProvider>
              </ToastProvider>
            </UserSessionProvider>
          </AudioProvider>
        </ThemeProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
};
export default App;
