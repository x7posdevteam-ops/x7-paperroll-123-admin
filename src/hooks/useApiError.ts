import { useState } from 'react';

export interface ApiError {
  message: string;
  type: 'session' | 'network' | 'server' | 'unknown';
  shouldRetry: boolean;
}

export function useApiError() {
  const [error, setError] = useState<ApiError | null>(null);

  const handleError = (err: unknown): ApiError => {
    let apiError: ApiError;

    // Type guard para AxiosError
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const axiosErr = err as { response?: { data?: { message?: string } }, message?: string };
      apiError = {
        message: axiosErr.response?.data?.message || axiosErr.message || 'Unknown error',
        type: 'server',
        shouldRetry: false
      };
    } else if (err instanceof Error) {
      apiError = {
        message: err.message,
        type: 'unknown',
        shouldRetry: false
      };
    } else {
      apiError = {
        message: 'Unknown error',
        type: 'unknown',
        shouldRetry: false
      };
    }

    setError(apiError);
    return apiError;
  };

  const clearError = () => setError(null);

  return { error, handleError, clearError };
}
