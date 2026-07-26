import { findProductMatch } from '@/src/features/products';
import type { Store, StoreSection } from '@/src/features/stores/store-types';

const getSectionById = (store: Store, sectionId: string): StoreSection => {
  const section = store.sections.find((currentSection) => currentSection.id === sectionId);

  if (section) {
    return section;
  }

  return store.sections[store.sections.length - 1] ?? { id: 'unknown', name: 'Noch nicht zugeordnet', sortOrder: 999 };
};

export function getStoreSectionForItem(itemName: string, store: Store): StoreSection {
  const match = findProductMatch(itemName);

  if (match) {
    return getSectionById(store, match.storeSectionId);
  }

  return getSectionById(store, 'unknown');
}

export function sortShoppingItemsByStoreLayout<T extends { name: string; checked: boolean }>(
  items: T[],
  store: Store
): T[] {
  return groupShoppingItemsByStoreSection(items, store).flatMap(({ items: sectionItems }) => sectionItems);
}

export function groupShoppingItemsByStoreSection<T extends { name: string; checked: boolean }>(
  items: T[],
  store: Store
): { section: StoreSection; items: T[] }[] {
  const sections = [...store.sections].sort((left, right) => left.sortOrder - right.sortOrder);
  const groupedItems = new Map<string, T[]>();

  for (const section of sections) {
    groupedItems.set(section.id, []);
  }

  for (const item of items) {
    const section = getStoreSectionForItem(item.name, store);
    const sectionItems = groupedItems.get(section.id) ?? [];
    sectionItems.push(item);
    groupedItems.set(section.id, sectionItems);
  }

  return sections
    .map((section) => {
      const sectionItems = groupedItems.get(section.id) ?? [];
      const uncheckedItems = sectionItems.filter((item) => !item.checked);
      const checkedItems = sectionItems.filter((item) => item.checked);

      return {
        section,
        items: [...uncheckedItems, ...checkedItems],
      };
    })
    .filter(({ items }) => items.length > 0);
}
