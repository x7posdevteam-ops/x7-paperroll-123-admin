// src/constants/role.enum.ts

export const UserRole = {
  PORTAL_ADMIN: 'portal_admin',
  PORTAL_USER: 'portal_user',
  MERCHANT_ADMIN: 'merchant_admin',
  MERCHANT_USER: 'merchant_user',
} as const;

export type UserRoleType = typeof UserRole[keyof typeof UserRole];
