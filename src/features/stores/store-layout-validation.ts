import { findProductCategory } from '@/src/features/products/product-matcher';
import { reweSachsenheim } from '@/src/features/stores/data/rewe-sachsenheim';
import { groupShoppingItemsByStoreSection } from '@/src/features/stores/store-section-sorter';

export function validateStoreLayout() {
  const sampleItems = [
    { id: '1', name: 'Milch', checked: false },
    { id: '2', name: 'Banane', checked: false },
    { id: '3', name: 'Cola Zero', checked: false },
    { id: '4', name: 'Lachs', checked: false },
    { id: '5', name: 'Shampoo', checked: false },
    { id: '6', name: 'Kaugummi', checked: false },
  ];

  const grouped = groupShoppingItemsByStoreSection(sampleItems, reweSachsenheim);

  return {
    milkCategory: findProductCategory('Milch')?.storeSectionId,
    bananaCategory: findProductCategory('Banane')?.storeSectionId,
    colaCategory: findProductCategory('Cola Zero')?.storeSectionId,
    salmonCategory: findProductCategory('Lachs')?.storeSectionId,
    shampooCategory: findProductCategory('Shampoo')?.storeSectionId,
    unknownCategory: findProductCategory('Widget')?.storeSectionId ?? null,
    groupedSections: grouped.map(({ section }) => section.id),
  };
}
