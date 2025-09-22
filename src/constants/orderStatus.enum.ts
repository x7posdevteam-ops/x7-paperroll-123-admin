// src/constants/orderStatus.enum.ts

export const OrderStatus = {
  PENDING: 'Pending',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
} as const;

export type OrderStatusType = typeof OrderStatus[keyof typeof OrderStatus];
