import api from './axiosConfig';
import type { Order, OrderItem } from '../types/order';

export const getOrdersPortal = async (token: string): Promise<Order[]> => {
  const response = await api.get(`/orders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Order[];
};

export const getOrderByIdPortal = async (id: number, token: string): Promise<Order> => {
  const response = await api.get(`/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Order;
};

export const updateOrderPortal = async (
  id: number,
  orderData: Partial<Omit<Order, 'id' | 'items' | 'merchant' | 'user'>>,
  token: string
): Promise<Order> => {
  const response = await api.patch(`/orders/${id}`, orderData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Order;
};

// New API to update only the order header
export const updateOrderHeaderPortal = async (
  id: number,
  headerData: Partial<Omit<Order, 'id' | 'items' | 'merchant' | 'user'>>,
  token: string
): Promise<Order> => {
  const response = await api.patch(`/orders/${id}`, headerData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Order;
};

// New API to update a specific item in the order
export const updateOrderItemPortal = async (
  orderId: number,
  itemId: number,
  itemData: Partial<Omit<OrderItem, 'id' | 'orderId' | 'product' | 'productId'>>,
  token: string
): Promise<OrderItem> => {
  const url = `/orders/${orderId}/item/${itemId}`;
  const response = await api.patch(url, itemData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as OrderItem;
};