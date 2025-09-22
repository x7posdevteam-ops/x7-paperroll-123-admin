import type { Merchant } from './merchant';
import type { ProductSummary } from './product';
import type { UserSummary } from './user';

export type Invoice = {
  id: number;
  total: number;
  invoiceStatus: string;
  merchant: Merchant
  user: UserSummary
  items: InvoiceItem[];
};

export type InvoiceItem = {
  id: number;
  itemNo: number;
  invoiceItemStatus: string;
  invoiceId: number;
  productId: number;
  product: ProductSummary;
  quantity: number;
  price: string;
};

export type InvoicesScreenProps = {
  token: string;
};