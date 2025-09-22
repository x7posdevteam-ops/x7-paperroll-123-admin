// Utility to safely add custom properties to Error objects
function augmentError<T extends Error, P extends object>(err: T, props: P): T & P {
  return Object.assign(err, props);
}


import axios from 'axios';

// Axios type fallbacks for strict TypeScript
type AxiosRequestConfig = Parameters<typeof axios.request>[0];
type AxiosResponse = Awaited<ReturnType<typeof axios.request>>;
type AxiosError = unknown;


// API Base URL - use Vite env or fallback
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

if (import.meta.env.DEV) {
  console.log('configured API_BASE_URL :', API_BASE_URL);
}


const instance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  // Do NOT set a global Content-Type header; let axios set it per request
});


// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
type FailedQueueItem = {
  resolve: (value: string) => void;
  reject: (error: unknown) => void;
};
let failedQueue: FailedQueueItem[] = [];

// Callback for when authentication fails completely
let onAuthFailure: (() => void) | null = null;

export const setAuthFailureCallback = (callback: () => void) => {
  onAuthFailure = callback;
};

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};


// Request interceptor to add access token
instance.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);


// Response interceptor to handle token refresh
instance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    // Type guard for error object
    if (typeof error !== 'object' || error === null) {
      return Promise.reject(error);
    }
  const errObj = error as { config?: AxiosRequestConfig; response?: { data?: Record<string, unknown>; status?: number }; code?: string; message?: string };
    const originalRequest = errObj.config as AxiosRequestConfig & { _retry?: boolean };

  if (errObj.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If refresh is already in progress, queue this request
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return instance(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');

        if (!refreshToken) {
          // No refresh token available, user needs to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');

          // Create a user-friendly error for session expiry
          const sessionError = augmentError(new Error('Your session has expired. Please log in again..'), {
            name: 'SessionExpiredError',
            friendlyMessage: 'Your session has expired. Please log in again..',
            isSessionExpired: true
          });
          processQueue(sessionError, null);

          // Trigger auth failure callback if available
          if (onAuthFailure) {
            onAuthFailure();
          }

          return Promise.reject(sessionError);
        }

        // Try to refresh the token
        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = (response.data ?? {}) as { accessToken: string; refreshToken?: string };

        // Store new tokens
        localStorage.setItem('access_token', accessToken);
        if (newRefreshToken) {
          localStorage.setItem('refresh_token', newRefreshToken);
        }

        // Update the authorization header for the original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        processQueue(null, accessToken);

        // Retry the original request
        return instance(originalRequest);
      } catch (refreshError: unknown) {
        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');

        // Create a user-friendly error for session expiry
        const sessionError = augmentError(new Error('Your session has expired. Please log in again..'), {
          name: 'SessionExpiredError',
          friendlyMessage: 'Your session has expired. Please log in again..',
          isSessionExpired: true,
          originalError: refreshError
        });
        processQueue(sessionError, null);

        // Trigger auth failure callback if available
        if (onAuthFailure) {
          onAuthFailure();
        }

        return Promise.reject(sessionError);
      } finally {
        isRefreshing = false;
      }
    }

    // For other errors, add friendly messages
  if (errObj.code === 'NETWORK_ERROR' || errObj.message === 'Network Error') {
      const networkError = augmentError(new Error('Connection error. Check your internet connection and try again..'), {
        name: 'NetworkError',
        friendlyMessage: 'Connection error. Check your internet connection and try again..',
        isNetworkError: true
      });
      return Promise.reject(networkError);
    }

  if (errObj.code === 'ECONNABORTED') {
      const timeoutError = augmentError(new Error('The request took too long. Please try again..'), {
        name: 'TimeoutError',
        friendlyMessage: 'The request took too long. Please try again..',
        isTimeoutError: true
      });
      return Promise.reject(timeoutError);
    }

  if (errObj.response?.status && errObj.response.status >= 500) {
      const serverError = augmentError(new Error('Server error. Please try again later..'), {
        name: 'ServerError',
        friendlyMessage: 'Server error. Please try again later..',
        isServerError: true
      });
      return Promise.reject(serverError);
    }

    // Add friendly message to other errors
    if (errObj.response?.data && typeof errObj.response.data === 'object' && 'message' in errObj.response.data) {
      (errObj as { friendlyMessage?: string }).friendlyMessage = (errObj.response.data as { message?: string }).message;
    } else {
      (errObj as { friendlyMessage?: string }).friendlyMessage = 'An unexpected error has occurred. Please try again..';
    }

    return Promise.reject(errObj);
  }
);

export default instance;