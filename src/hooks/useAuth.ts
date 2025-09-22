import { useCallback, useEffect, useState } from 'react';
import { refreshTokenApi } from '../api/authApi';
import { useUser } from '../context/useUser';

export const useAuth = () => {
  const { user, setUser, logout, setTokens } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkAuthStatus = useCallback(async () => {
    try {
  const accessToken = localStorage.getItem('access_token');
  const refreshToken = localStorage.getItem('refresh_token');
  const userData = localStorage.getItem('user');

      if (accessToken && refreshToken && userData) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, [setUser]);

  const refreshAccessToken = useCallback(async (): Promise<boolean> => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        return false;
      }

      type RefreshResponse = {
        accessToken: string;
        refreshToken?: string;
      };
      const response = await refreshTokenApi(refreshToken) as RefreshResponse;
      const { accessToken, refreshToken: newRefreshToken } = response;

      await setTokens(accessToken, newRefreshToken || refreshToken);
      return true;
    } catch (error) {
      console.error('Failed to refresh token:', error);
      await logout();
      return false;
    }
  }, [setTokens, logout]);

  const handleLogout = useCallback(async () => {
    await logout();
    setIsAuthenticated(false);
  }, [logout]);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  useEffect(() => {
    setIsAuthenticated(!!user);
  }, [user]);

  return {
    user,
    isLoading,
    isAuthenticated,
    refreshAccessToken,
    logout: handleLogout,
    checkAuthStatus,
  };
};
