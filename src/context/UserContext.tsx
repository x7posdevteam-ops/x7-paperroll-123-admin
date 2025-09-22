import React, { useEffect, useState } from 'react';
import { setAuthFailureCallback } from '../api/axiosConfig';
import { UserContext } from './UserContext';
import type { User } from './UserContext.types';

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);

  const logout = async () => {
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
  };

  useEffect(() => {
    const data = localStorage.getItem('user');
    if (data) setUser(JSON.parse(data));

    setAuthFailureCallback(() => {
      logout();
    });
  }, []);

  const setTokens = async (accessToken: string, refreshToken: string) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
  };

  return (
    <UserContext.Provider value={{ user, setUser, logout, setTokens }}>
      {children}
    </UserContext.Provider>
  );
}