import type { Merchant } from './merchant';
import type { ProductSummary } from './product';
import type { UserSummary } from './user';
export type Cart = {
  id: number;
  total: number;
  cartStatus: string;
  merchant: Merchant
  user: UserSummary
  items: CartItem[];
};
export type CartItem = {
  id: number;
  itemNo: number;
  cartId: number;
  productId: number;
  product: ProductSummary;
  quantity: number;
  price: string;
  cartItemStatus: string;
};

export type CartsScreenProps = {
  token: string;
};