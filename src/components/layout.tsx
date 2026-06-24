import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useUserSession } from '../context/UserSessionContext';
import { useSettings } from '../context/SettingsContext';
import { Trophy, Settings, Play, Home, ShieldAlert } from 'lucide-react';

export const Layout: React.FC = () => {
  const { state } = useUserSession();
  const { settings } = useSettings();
  const location = useLocation();

  const isDev = state.role === 'developer';

  const navItems = [
    { path: '/', label: 'Home', icon: <Home size={16} /> },
    { path: '/play/classic', label: 'Play', icon: <Play size={16} /> },
    { path: '/leaderboard', label: 'Leaderboard', icon: <Trophy size={16} /> },
    { path: '/settings', label: 'Settings', icon: <Settings size={16} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-game-background text-game-text-primary transition-colors duration-200">
      {/* WCAG Accessibility Skip Link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="bg-game-surface border-b border-game-border sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-6xl mx-auto px-space-4 py-space-3 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-space-2 font-display font-bold text-lg md:text-xl tracking-tight text-game-primary select-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-game-accent rounded-radius-sm"
          >
            <span>🐍 Retro Snake</span>
            {isDev && (
              <span className="flex items-center gap-1 text-xs bg-game-warning/10 text-game-warning border border-game-warning/20 px-1.5 py-0.5 rounded-radius-pill font-mono">
                <ShieldAlert size={10} />
                DEV
              </span>
            )}
          </Link>

          {/* Navigation links - rendered only if player is authenticated */}
          {state.isAuthenticated && (
            <nav className="hidden sm:flex items-center gap-space-4" aria-label="Main Navigation">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path === '/play/classic' && location.pathname.startsWith('/play'));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-space-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-game-accent rounded-radius-sm p-1
                      ${isActive ? 'text-game-primary' : 'text-game-text-secondary hover:text-game-text-primary'}
                    `}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* User Nickname / guest Status */}
          <div className="flex items-center gap-space-3">
            {state.nickname ? (
              <div className="flex items-center gap-space-2">
                <div className="h-8 w-8 rounded-full bg-game-primary/10 text-game-primary flex items-center justify-center font-bold text-sm select-none uppercase font-mono">
                  {state.nickname.substring(0, 2)}
                </div>
                <span className="hidden md:inline text-sm font-semibold text-game-text-secondary">
                  {state.nickname}
                </span>
              </div>
            ) : (
              <span className="text-xs bg-game-border text-game-text-secondary px-2 py-1 rounded-radius-sm">
                Guest
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        id="main-content"
        className="flex-1 w-full max-w-6xl mx-auto px-space-4 py-space-6 flex flex-col justify-center focus:outline-none"
        tabIndex={-1}
      >
        <Outlet />
      </main>

      {/* Mobile Sticky Navigation (bottom bar) */}
      {state.isAuthenticated && (
        <nav
          className="sm:hidden fixed bottom-0 left-0 right-0 bg-game-surface border-t border-game-border flex justify-around py-space-2 z-40 transition-colors duration-200"
          aria-label="Mobile Navigation"
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path === '/play/classic' && location.pathname.startsWith('/play'));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-game-accent rounded-radius-sm p-1
                  ${isActive ? 'text-game-primary' : 'text-game-text-secondary hover:text-game-text-primary'}
                `}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* Footer */}
      <footer className="w-full bg-game-background border-t border-game-border py-space-4 transition-colors duration-200 mt-auto select-none sm:mb-0 mb-14">
        <div className="max-w-6xl mx-auto px-space-4 text-center">
          <p className="text-xs text-game-text-disabled">
            © 2026 Retro Snake. Built with React 19 & Tailwind CSS. WCAG 2.1 AA Compliant.
          </p>
        </div>
      </footer>
    </div>
  );
};
export default Layout;
