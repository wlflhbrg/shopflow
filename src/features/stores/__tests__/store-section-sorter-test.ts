import { reweSachsenheim } from '@/src/features/stores/data/rewe-sachsenheim';
import {
  groupShoppingItemsByStoreSection,
  sortShoppingItemsByStoreLayout,
} from '@/src/features/stores/store-section-sorter';

type TestItem = {
  id: string;
  name: string;
  checked: boolean;
};

const item = (id: string, name: string, checked = false): TestItem => ({ id, name, checked });

describe('store-section-sorter', () => {
  it('sorts items by the REWE Sachsenheim section order', () => {
    const items = [
      item('unknown', 'Testprodukt'),
      item('cola', 'Cola'),
      item('banana', 'Bananen'),
      item('milk', 'Milch'),
    ];

    expect(sortShoppingItemsByStoreLayout(items, reweSachsenheim).map(({ id }) => id)).toEqual([
      'banana',
      'milk',
      'cola',
      'unknown',
    ]);
  });

  it('places unchecked items before checked items within a section', () => {
    const items = [
      item('checked-first', 'Bananen', true),
      item('unchecked-first', 'Äpfel'),
      item('checked-second', 'Orangen', true),
      item('unchecked-second', 'Zitronen'),
    ];

    const [fruitGroup] = groupShoppingItemsByStoreSection(items, reweSachsenheim);

    expect(fruitGroup.section.id).toBe('fruit-vegetables');
    expect(fruitGroup.items.map(({ id }) => id)).toEqual([
      'unchecked-first',
      'unchecked-second',
      'checked-first',
      'checked-second',
    ]);
  });

  it('preserves a manual item order within the same section for guided shopping', () => {
    const items = [
      item('apple', 'Äpfel'),
      item('banana', 'Bananen'),
      item('milk', 'Milch'),
    ];

    expect(sortShoppingItemsByStoreLayout(items, reweSachsenheim).map(({ id }) => id)).toEqual([
      'apple',
      'banana',
      'milk',
    ]);
  });

  it('omits empty store sections and groups unknown products last', () => {
    const groups = groupShoppingItemsByStoreSection(
      [item('milk', 'Milch'), item('unknown', 'Unbekanntes Spezialprodukt')],
      reweSachsenheim
    );

    expect(groups.map(({ section }) => section.id)).toEqual(['dairy', 'unknown']);
  });
});
