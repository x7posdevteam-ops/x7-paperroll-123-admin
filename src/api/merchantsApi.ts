
import api from './axiosConfig';
import type { Merchant } from '../types/merchant';
// import { MerchantStatus } from '../constants/merchantStatus.enum';

export interface CreateMerchantDto {
  name: string;
  companyId: number;
  merchantId: string;
  email: string;
  address?: string;
  city?: string;
  county?: string;
  state?: string;
  country?: string;
  phoneNumber?: string;
  website?: string;
  merchantStatus?: string;
}

export const getMerchantsPortal = async (token: string): Promise<Merchant[]> => {
  const response = await api.get(`/merchants`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Merchant[];
};

export const getMerchantByIdPortal = async (id: number, token: string): Promise<Merchant> => {
  const response = await api.get(`/merchants/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Merchant;
};
export const addMerchantPortal = async (merchant: CreateMerchantDto, token: string): Promise<Merchant> => {
  try {
    console.log('Adding merchant:', merchant);
    const response = await api.post('/merchants', merchant, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Merchant;
  } catch (error) {
    const errObj = error as { response?: { status?: number; data?: { message?: string } } };
    if (errObj.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (errObj.response?.status === 400) {
      throw new Error(
        Array.isArray(errObj.response.data?.message)
          ? errObj.response.data.message.join(', ')
          : errObj.response.data?.message || 'Bad Request.'
      );
    } else if (errObj.response?.status === 403) {
      throw new Error('Access denied. Insufficient permissions.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to create product');
  }
};

export const updateMerchantPortal = async (
  id: number,
  updateData: Partial<Omit<Merchant, 'id'>>,
  token: string
): Promise<Merchant> => {
  const response = await api.put(`/merchants/${id}`, updateData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Merchant;
};

