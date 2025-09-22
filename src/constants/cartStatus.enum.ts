// src/carts/constants/cartStatus.enum.ts

export const CartStatus = {
  ACTIVE: 'Active',
  IN_PAYMENT_PROCESS: 'In payment process',
  ABANDONED: 'Abandoned',
  PAYMENT_FAILED: 'Payment failed',
  PAYMENT_COMPLETED: 'Payment completed',
  RESERVED: 'Reserved',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
  AWAITING_VALIDATION: 'Awaiting validation',
  COMBINED: 'Combined',
} as const;

export type CartStatusType = typeof CartStatus[keyof typeof CartStatus];
