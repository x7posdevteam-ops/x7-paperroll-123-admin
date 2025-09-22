
import api from './axiosConfig';
import type { Company } from '../types/company';
// import { CompanyStatus } from '../constants/companyStatus.enum';

export interface CreateCompanyDto {
  name: string;
  email: string;
  address?: string;
  phoneNumber?: string;
  website?: string;
  companyStatus?: string;
  // companyStatus?: typeof CompanyStatus;
}

export const getCompaniesPortal = async (token: string): Promise<Company[]> => {
  const response = await api.get(`/companies`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Company[];
};

export const getCompanyByIdPortal = async (id: number, token: string): Promise<Company> => {
  const response = await api.get(`/companies/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Company;
};
export const addCompanyPortal = async (company: CreateCompanyDto, token: string): Promise<Company> => {
  try {
    console.log('Adding company:', company);
    const response = await api.post('/companies', company, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Company;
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

export const updateCompanyPortal = async (
  id: number,
  updateData: Partial<Omit<Company, 'id'>>,
  token: string
): Promise<Company> => {
  const response = await api.put(`/companies/${id}`, updateData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Company;
};

