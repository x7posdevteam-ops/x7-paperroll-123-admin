import type { OrderItemStatusType } from '../constants/orderItemStatus.enum';
import type { OrderStatusType } from '../constants/orderStatus.enum';
import type { Merchant } from './merchant';
import type { ProductSummary } from './product';
import type { UserSummary } from './user';

export type Order = {
  id: number;
  total: number;
  orderStatus: OrderStatusType;
  merchant: Merchant
  user: UserSummary
  items: OrderItem[];
};
export type OrderItem = {
  id: number;
  itemNo: number;
  orderItemStatus: OrderItemStatusType;
  orderId: number;
  productId: number;
  product: ProductSummary;
  quantity: number;
  price: string;
};

export type OrdersScreenProps = {
  token: string;
};