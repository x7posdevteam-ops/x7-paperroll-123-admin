// src/constants/productCategory.enum.ts

export const ProductCategory = {
  PAPER_ROLLS: 'Paper Rolls',
  RIBBONS: 'Ribbons',
  LABELS: 'Labels',
  CABLES: 'Cables',
  BATTERIES: 'Batteries',
} as const;

export type ProductCategoryType = typeof ProductCategory[keyof typeof ProductCategory];
