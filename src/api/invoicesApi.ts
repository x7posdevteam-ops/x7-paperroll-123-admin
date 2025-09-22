
import api from './axiosConfig';
import type { Invoice, InvoiceItem } from '../types/invoice';

export const getInvoicesPortal = async (token: string): Promise<Invoice[]> => {
  const response = await api.get(`/invoices`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Invoice[];
};

export const getInvoiceByIdPortal = async (id: number, token: string): Promise<Invoice> => {
  const response = await api.get(`/invoices/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Invoice;
};

export const updateInvoiceHeaderPortal = async (
  id: number,
  updateData: Partial<Omit<Invoice, 'id' | 'items' | 'merchant' | 'user'>>,
  token: string
): Promise<Invoice> => {
  const response = await api.patch(`/invoices/${id}`, updateData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Invoice;
};

export const updateInvoiceItemPortal = async (
  invoiceId: number,
  itemId: number,
  updateData: Partial<Omit<InvoiceItem, 'id' | 'invoiceId' | 'product' | 'productId'>>,
  token: string
): Promise<InvoiceItem> => {
  const response = await api.patch(`/invoices/${invoiceId}/item/${itemId}`, updateData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as InvoiceItem;
};
