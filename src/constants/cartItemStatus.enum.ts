// src/carts/constants/cartStatus.enum.ts

export const CartItemStatus = {
  ACTIVE: 'Active',
  SAVED: 'Saved',
  CANCELLED: 'Cancelled',
} as const;

export type CartItemStatusType = typeof CartItemStatus[keyof typeof CartItemStatus];
