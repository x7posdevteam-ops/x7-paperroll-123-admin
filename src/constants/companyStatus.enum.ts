// src/carts/constants/cartStatus.enum.ts

export const CompanyStatus = {
  PENDING: 'Pending',
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
} as const;

export type CompanyStatusType = typeof CompanyStatus[keyof typeof CompanyStatus];