
import api from './axiosConfig';
import type { Cart, CartItem } from '../types/cart';

export const getCartsPortal = async (token: string): Promise<Cart[]> => {
  const response = await api.get(`/carts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Cart[];
};

export const getCartByIdPortal = async (id: number, token: string): Promise<Cart> => {
  const response = await api.get(`/carts/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Cart;
};

export const updateCartHeaderPortal = async (
  cartId: number,
  changes: Partial<Omit<Cart, 'id' | 'items' | 'merchant' | 'user'>>,
  token: string
): Promise<Cart> => {
  const response = await api.patch(`/carts/${cartId}`, changes, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as Cart;
};

export const updateCartItemPortal = async (
  cartId: number,
  itemId: number,
  changes: Partial<Omit<CartItem, 'id' | 'cartId' | 'product' | 'productId'>>,
  token: string
): Promise<CartItem> => {
  const url = `/carts/${cartId}/item/${itemId}`;
  const response = await api.patch(url, changes, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as CartItem;
};
