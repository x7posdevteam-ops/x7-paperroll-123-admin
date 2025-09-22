// src/constants/orderItemStatus.enum.ts

export const OrderItemStatus = {
  PENDING: 'Pending',
  // IN_PREPARATION: 'In Preparation',
  // READY_TO_SHIP: 'Ready to Ship',
  // IN_TRANSIT: 'In Transit',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURNED: 'Returned',
} as const;

export type OrderItemStatusType = typeof OrderItemStatus[keyof typeof OrderItemStatus];

