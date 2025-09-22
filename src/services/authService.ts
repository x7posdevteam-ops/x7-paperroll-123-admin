import { refreshTokenApi } from '../api/authApi';

export class AuthService {
  private static instance: AuthService;

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async getAccessToken(): Promise<string | null> {
    return Promise.resolve(localStorage.getItem('access_token'));
  }

  async getRefreshToken(): Promise<string | null> {
    return Promise.resolve(localStorage.getItem('refresh_token'));
  }

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    return Promise.resolve();
  }

  async clearTokens(): Promise<void> {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    return Promise.resolve();
  }

  async refreshAccessToken(): Promise<{ success: boolean; accessToken?: string }> {
    try {
      const refreshToken = await this.getRefreshToken();
      if (!refreshToken) {
        return { success: false };
      }

      const response = await refreshTokenApi(refreshToken);
      
      const { accessToken, refreshToken: newRefreshToken } = response as { accessToken: string; refreshToken?: string };

      await this.setTokens(accessToken, newRefreshToken || refreshToken);
      return { success: true, accessToken };
    } catch (error) {
      console.error('Failed to refresh token:', error);
      await this.clearTokens();
      return { success: false };
    }
  }

  async isTokenValid(): Promise<boolean> {
    try {
      const accessToken = await this.getAccessToken();
      if (!accessToken) return false;
      // Simple check - in a real app you might want to decode the JWT and check expiration
      return true;
    } catch {
      return false;
    }
  }
}

export const authService = AuthService.getInstance();
