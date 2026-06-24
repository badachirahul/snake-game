import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUserSession } from '../../context/UserSessionContext';

interface GuardProps {
  children: React.ReactElement;
}

export const WelcomeGuard: React.FC<GuardProps> = ({ children }) => {
  const { state } = useUserSession();

  if (state.isAuthenticated && state.nickname) {
    return <Navigate to="/" replace />;
  }

  return children;
};
export default WelcomeGuard;
