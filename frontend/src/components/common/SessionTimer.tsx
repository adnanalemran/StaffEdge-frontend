import React, { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';

interface SessionTimerProps {
  className?: string;
}

const SessionTimer: React.FC<SessionTimerProps> = ({ className = '' }) => {
  const { isAuth, getRememberMe } = useAuth();
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    if (!isAuth()) return;

    const updateTimer = () => {
      const expiration = localStorage.getItem('tokenExpiration');
      if (!expiration) return;

      const remainingMs = parseInt(expiration) - Date.now();
      if (remainingMs <= 0) return;

      const days = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remainingMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        setTimeRemaining(`${days}d ${hours}h`);
      } else if (hours > 0) {
        setTimeRemaining(`${hours}h ${minutes}m`);
      } else {
        setTimeRemaining(`${minutes}m`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [isAuth]);

  if (!isAuth() || !timeRemaining) return null;

  const rememberMe = getRememberMe();

  return (
    <div className={`text-xs text-gray-500 ${className}`}>
      Session: {timeRemaining} {rememberMe && '(Extended)'}
    </div>
  );
};

export default SessionTimer;
