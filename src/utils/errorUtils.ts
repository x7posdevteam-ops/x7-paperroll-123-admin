export interface ApiError {
  friendlyMessage?: string;
  name?: string;
  isSessionExpired?: boolean;
  code?: string;
  message?: string;
  isNetworkError?: boolean;
  isTimeoutError?: boolean;
  isServerError?: boolean;
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
}

export const getApiErrorMessage = (error: ApiError): string => {
  // Check if it's already a friendly error from our interceptor
  if (error.friendlyMessage) {
    return error.friendlyMessage;
  }

  // Handle session expired errors
  if (error.name === 'SessionExpiredError' || error.isSessionExpired) {
    return 'Your session has expired. Please log in again..';
  }

  // Handle network errors
  if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error' || error.isNetworkError) {
    return 'Connection error. Check your internet connection and try again..';
  }

  // Handle timeout errors
  if (error.code === 'ECONNABORTED' || error.isTimeoutError) {
    return 'The request took too long. Please try again..';
  }

  // Handle server errors (5xx)
  if ((typeof error.response?.status === 'number' && error.response.status >= 500) || error.isServerError) {
    return 'Server error. Please try again later..';
  }

  // Handle client errors (4xx)
  if (typeof error.response?.status === 'number' && error.response.status >= 400 && error.response.status < 500) {
    return error.response?.data?.message || 'An error occurred during the request. Please verify the information entered..';
  }

  // Handle unknown errors
  return 'An unexpected error has occurred. Please try again..';
};

export const shouldRetryError = (error: ApiError): boolean => {
  // Don't retry session expired errors
  if (error.name === 'SessionExpiredError' || error.isSessionExpired) {
    return false;
  }

  // Retry network and timeout errors
  if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error' || error.isNetworkError) {
    return true;
  }

  if (error.code === 'ECONNABORTED' || error.isTimeoutError) {
    return true;
  }

  // Retry server errors
  if ((typeof error.response?.status === 'number' && error.response.status >= 500) || error.isServerError) {
    return true;
  }

  // Don't retry client errors (4xx) by default
  return false;
};
