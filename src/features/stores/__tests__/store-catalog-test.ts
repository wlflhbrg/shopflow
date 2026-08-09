import {
  availableStores,
  getStoreById,
  getStoreDisplayName,
} from '@/src/features/stores/store-catalog';

describe('store-catalog', () => {
  it('exposes REWE Sachsenheim as a selectable store', () => {
    expect(availableStores.map(({ id }) => id)).toContain('rewe-sachsenheim');
    expect(getStoreById('rewe-sachsenheim')?.name).toBe('REWE Sachsenheim');
  });

  it('provides clear names for unassigned and unsupported stores', () => {
    expect(getStoreDisplayName(null)).toBe('Noch kein Markt ausgewählt');
    expect(getStoreDisplayName('missing-store')).toBe('Unbekannter Markt');
    expect(getStoreById('missing-store')).toBeNull();
  });
});
