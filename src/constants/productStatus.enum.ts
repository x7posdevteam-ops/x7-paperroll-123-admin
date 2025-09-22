// src/constants/productStatus.enum.ts

export const ProductStatus = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
} as const;

export type ProductStatusType = typeof ProductStatus[keyof typeof ProductStatus];
