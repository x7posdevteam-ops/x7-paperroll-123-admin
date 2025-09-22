export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  imageUrl?: string;
  category?: string;
  productCategory?: string;
  stock?: number;
  productStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSummary {
  id: number;
  name: string;
  price: string;
  imageUrl?: string;
}

export type ProductsScreenProps = {
  token: string;
};

export type ViewMode = 'grid' | 'list';
