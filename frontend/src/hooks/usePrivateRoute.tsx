import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';

export function usePrivateRoute() {
  const navigate = useNavigate();
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate({ to: '/sign-in' });
    }
  }, [navigate]);
} 