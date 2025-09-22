import api from './axiosConfig';

export async function loginApi(email: string, password: string) {
  const response = await api.post(`/auth/login`, {
    email,
    password,
  });
  return response.data; 
}

export async function refreshTokenApi(refreshToken: string) {
  const response = await api.post('/auth/refresh-token', {
    refreshToken,
  });
  return response.data;
}

export async function forgotPassword(email: string) {
  const response = await api.post(`/auth/forgot-password`, {
    email,
  });
  return response.data; 
}

export async function resetPasswordApi(token: string, newPassword: string) {
  const response = await api.post('/auth/reset-password', {
    token,
    newPassword,
  });
  return response.data;
}