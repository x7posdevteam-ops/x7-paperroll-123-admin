import { useState } from 'react';
import { useUser } from '../context/useUser';

export interface FriendlyError {
  message: string;
  type: 'session_expired' | 'network' | 'server' | 'unknown';
  showRetry?: boolean;
}

export const useErrorHandler = () => {
  interface ErrorObject {
    name?: string;
    code?: string;
    message?: string;
    response?: {
      status?: number;
      data?: {
        message?: string;
      };
    };
  }
  const [error, setError] = useState<FriendlyError | null>(null);
  const { logout } = useUser();

      const handleError = (err: unknown): FriendlyError => {
        const errObj = err as ErrorObject;
    // Handle session expired errors
      if (errObj.name === 'SessionExpiredError' || (errObj.response?.status === 401)) {
      return {
        message: 'Your session has expired. Please log in again..',
        type: 'session_expired',
        showRetry: false
      };
    }

    // Handle network errors
      if (errObj.code === 'NETWORK_ERROR' || errObj.message === 'Network Error') {
      return {
        message: 'Connection error. Check your internet connection and try again..',
        type: 'network',
        showRetry: true
      };
    }

    // Handle timeout errors
      if (errObj.code === 'ECONNABORTED') {
      return {
        message: 'The request took too long. Please try again..',
        type: 'network',
        showRetry: true
      };
    }

    // Handle server errors (5xx)
    if (typeof errObj.response?.status === 'number' && errObj.response.status >= 500) {
      return {
        message: 'Server error. Please try again later..',
        type: 'server',
        showRetry: true
      };
    }

    // Handle client errors (4xx)
    if (typeof errObj.response?.status === 'number' && errObj.response.status >= 400 && errObj.response.status < 500) {
      return {
            message: errObj.response?.data?.message || 'An error occurred during the request. Please verify the information entered..',
        type: 'unknown',
        showRetry: false
      };
    }

    // Handle unknown errors
    return {
      message: 'An unexpected error has occurred. Please try again..',
      type: 'unknown',
      showRetry: true
    };
  };

  const processError = async (err: unknown) => {
    const friendlyError = handleError(err);
    setError(friendlyError);

    // Auto-logout for session expired errors
    if (friendlyError.type === 'session_expired') {
      try {
        await logout();
        // Navigation to login will be handled by UserContext/AppNavigator
      } catch (logoutError) {
        console.error('Error during logout:', logoutError);
      }
    }
  };

  const clearError = () => {
    setError(null);
  };

  const retryLastAction = () => {
    setError(null);
    // This should be implemented by the calling component
  };

  return {
    error,
    processError,
    clearError,
    retryLastAction
  };
};
