import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';

// Layout
import { Layout } from './components/layout';

// Guards
import { NicknameGuard } from './routes/guards/NicknameGuard';
import { WelcomeGuard } from './routes/guards/WelcomeGuard';
import { DevModeGuard } from './routes/guards/DevModeGuard';

// Pages (Screens)
import WelcomePage from './pages/home-page'; // Welcome Nickname Setup Page
import MainMenuPage from './pages/home-page'; // We can combine/use pages/home-page.tsx for Main Menu as well or keep them distinct.
// Wait, routes.md lists:
// - SCR-001 /welcome (Welcome nickname setup) -> WelcomePage (WelcomeScreen)
// - SCR-002 / (Main Menu) -> HomePage (MainMenuScreen)
// - SCR-003 /play/:mode (Game Board) -> PlayPage (GameScreen)
// - SCR-004 /leaderboard -> LeaderboardPage (LeaderboardScreen)
// - SCR-005 /settings -> SettingsPage (SettingsScreen)
// - SCR-006 /settings/developer -> DevConsolePage (DeveloperConsoleScreen)

// We'll export page components:
import WelcomePageScreen from './pages/welcome-page';
import MainMenuPageScreen from './pages/home-page';
import PlayPageScreen from './pages/play-page';
import LeaderboardPageScreen from './pages/leaderboard-page';
import SettingsPageScreen from './pages/settings-page';
import DevConsolePageScreen from './pages/dev-console-page';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Unauthenticated routes: Welcome nickname setup */}
        <Route
          path="/welcome"
          element={
            <WelcomeGuard>
              <WelcomePageScreen />
            </WelcomeGuard>
          }
        />

        {/* Authenticated routes protected by NicknameGuard */}
        <Route
          path="/"
          element={
            <NicknameGuard>
              <MainMenuPageScreen />
            </NicknameGuard>
          }
        />
        
        <Route
          path="/play"
          element={<Navigate to="/play/classic" replace />}
        />
        
        <Route
          path="/play/:mode"
          element={
            <NicknameGuard>
              <PlayPageScreen />
            </NicknameGuard>
          }
        />
        
        <Route
          path="/leaderboard"
          element={
            <NicknameGuard>
              <LeaderboardPageScreen />
            </NicknameGuard>
          }
        />
        
        <Route
          path="/settings"
          element={
            <NicknameGuard>
              <SettingsPageScreen />
            </NicknameGuard>
          }
        />

        {/* Developer guarded route */}
        <Route
          path="/settings/developer"
          element={
            <NicknameGuard>
              <DevModeGuard>
                <DevConsolePageScreen />
              </DevModeGuard>
            </NicknameGuard>
          }
        />

        {/* Catch-all route -> redirect to main menu */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
export default AppRoutes;
