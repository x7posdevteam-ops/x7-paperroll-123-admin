// src/api/productsApi.ts
import api from './axiosConfig';
import type { Product } from '../types/product';
import type { InvoiceItem } from '../types/invoice';
import type { OrderItem } from '../types/order';
import type { CartItem } from '../types/cart';

export interface CreateProductDto {
  name: string;
  price: number;
  description?: string;
  imageUrl?: string;
  category?: string;
  stock?: number;
  productStatus?: string;
  productCategory?: string;
}

export const getProductsPortal = async (token: string): Promise<Product[]> => {
  try {
    const response = await api.get('/products', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product[];
  } catch (error) {
    const errObj = error as { response?: { status?: number; data?: { message?: string } } };
    if (errObj.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (errObj.response?.status === 403) {
      throw new Error('Access denied. Insufficient permissions.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to fetch products');
  }
};

export const getProductByIdPortal = async (id: number, token: string): Promise<Product> => {
  try {
    const response = await api.get(`/products/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product;
  } catch (error) {
    const errObj = error as { response?: { status?: number; data?: { message?: string } } };
    if (errObj.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (errObj.response?.status === 403) {
      throw new Error('Access denied. Insufficient permissions.');
    } else if (errObj.response?.status === 404) {
      throw new Error('Product not found.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to fetch product');
  }
};

export const addProductPortal = async (product: CreateProductDto, token: string): Promise<Product> => {
  try {
    const response = await api.post('/products', product, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product;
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

export const uploadImage = async (
  productId: number,
  file: File,
  token: string
): Promise<{ imagePath: string }> => {
  const formData = new FormData();
  formData.append('file', file, file.name);
  const response = await api.post(`/products/${productId}/upload`, formData, {
    headers: {
      'Authorization': `Bearer ${token}`,
      // Content-Type is set automatically by axios for FormData
    },
  });
  return response.data as { imagePath: string };
};

export const updateProductPortal = async (
  id: number,
  product: CreateProductDto,
  token: string
): Promise<Product> => {
  try {
    const response = await api.put(`/products/${id}`, product, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product;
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
    } else if (errObj.response?.status === 404) {
      throw new Error('Product not found.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to update product');
  }
};

export const getProductInvoiceItemsApi = async (
  id: number,
  token: string
): Promise<Product & { invoiceItems: InvoiceItem[] }> => {
  try {
    const response = await api.get(`/products/${id}/invoicesItems`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product & { invoiceItems: InvoiceItem[] };
  } catch (error) {
    const errObj = error as { response?: { status?: number; data?: { message?: string } } };
    if (errObj.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (errObj.response?.status === 403) {
      throw new Error('Access denied. Insufficient permissions.');
    } else if (errObj.response?.status === 404) {
      throw new Error('Product not found.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to fetch invoice items');
  }
};

export const getProductOrderItemsApi = async (
  id: number,
  token: string
): Promise<Product & { orderItems: OrderItem[] }> => {
  try {
    const response = await api.get(`/products/${id}/ordersItems`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product & { orderItems: OrderItem[] };
  } catch (error) {
    const errObj = error as { response?: { status?: number; data?: { message?: string } } };
    if (errObj.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (errObj.response?.status === 403) {
      throw new Error('Access denied. Insufficient permissions.');
    } else if (errObj.response?.status === 404) {
      throw new Error('Product not found.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to fetch order items');
  }
};

export const getProductCartItemsApi = async (
  id: number,
  token: string
): Promise<Product & { cartItems: CartItem[] }> => {
  try {
    const response = await api.get(`/products/${id}/cartsItems`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data as Product & { cartItems: CartItem[] };
  } catch (error) {
    const errObj = error as { response?: { status?: number; data?: { message?: string } } };
    if (errObj.response?.status === 401) {
      throw new Error('Session expired. Please login again.');
    } else if (errObj.response?.status === 403) {
      throw new Error('Access denied. Insufficient permissions.');
    } else if (errObj.response?.status === 404) {
      throw new Error('Product not found.');
    } else if (errObj.response?.status && errObj.response.status >= 500) {
      throw new Error('Server error. Please try again later.');
    } else if (!errObj.response) {
      throw new Error('Network error. Please check your connection.');
    }
    throw new Error(errObj.response?.data?.message || 'Failed to fetch cart items');
  }
};