import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUserSession } from '../../context/UserSessionContext';

interface GuardProps {
  children: React.ReactElement;
}

export const DevModeGuard: React.FC<GuardProps> = ({ children }) => {
  const { state } = useUserSession();

  if (state.role !== 'developer') {
    return <Navigate to="/settings" replace />;
  }

  return children;
};
export default DevModeGuard;
