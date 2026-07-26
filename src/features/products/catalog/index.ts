import { bakeryProducts } from '@/src/features/products/catalog/bakery';
import { beverageProducts } from '@/src/features/products/catalog/beverages';
import { dairyProducts } from '@/src/features/products/catalog/dairy';
import { frozenProducts } from '@/src/features/products/catalog/frozen';
import { fruitProducts } from '@/src/features/products/catalog/fruit';
import { householdProducts } from '@/src/features/products/catalog/household';
import { meatProducts } from '@/src/features/products/catalog/meat';
import { pantryProducts } from '@/src/features/products/catalog/pantry';
import { snackProducts } from '@/src/features/products/catalog/snacks';
import { vegetableProducts } from '@/src/features/products/catalog/vegetables';
import type { Product } from '@/src/features/products/product-types';

export { bakeryProducts } from '@/src/features/products/catalog/bakery';
export { beverageProducts } from '@/src/features/products/catalog/beverages';
export { dairyProducts } from '@/src/features/products/catalog/dairy';
export { frozenProducts } from '@/src/features/products/catalog/frozen';
export { fruitProducts } from '@/src/features/products/catalog/fruit';
export { householdProducts } from '@/src/features/products/catalog/household';
export { meatProducts } from '@/src/features/products/catalog/meat';
export { pantryProducts } from '@/src/features/products/catalog/pantry';
export { snackProducts } from '@/src/features/products/catalog/snacks';
export { vegetableProducts } from '@/src/features/products/catalog/vegetables';

export const allProducts: Product[] = [
  ...bakeryProducts,
  ...beverageProducts,
  ...dairyProducts,
  ...frozenProducts,
  ...fruitProducts,
  ...householdProducts,
  ...meatProducts,
  ...pantryProducts,
  ...snackProducts,
  ...vegetableProducts,
];

export const productCatalog = allProducts;
export const products = allProducts;
