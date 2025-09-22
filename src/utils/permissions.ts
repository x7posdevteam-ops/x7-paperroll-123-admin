import { UserRole } from '../constants/role.enum';
import { Scope } from '../constants/scope.enum';

export function isPortalUser(user: any) {
  return user.role === UserRole.PORTAL_ADMIN || user.role === UserRole.PORTAL_USER;
}

export function isMerchantUser(user: any) {
  return user.role === UserRole.MERCHANT_ADMIN || user.role === UserRole.MERCHANT_USER;
}

export function canAccessAllMerchants(user: any) {
  return isPortalUser(user);
}

export function canAccessSingleMerchant(user: any) {
  return isMerchantUser(user);
}

export function canAccessConfigAndReports(user: any) {
  return isPortalUser(user) && (
    user.scope === Scope.ADMIN_PORTAL
  );
}

export function canAccessTransactions(user: any) {
  return isMerchantUser(user) && (
    user.scope === Scope.MERCHANT_WEB ||
    user.scope === Scope.MERCHANT_ANDROID ||
    user.scope === Scope.MERCHANT_IOS ||
    user.scope === Scope.MERCHANT_CLOVER
  );
}