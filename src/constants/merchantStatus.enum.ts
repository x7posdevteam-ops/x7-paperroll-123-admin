// src/carts/constants/cartStatus.enum.ts

export const MerchantStatus = {
  PENDING: 'Pending',
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
} as const;

export type MerchantStatusType = typeof MerchantStatus[keyof typeof MerchantStatus];