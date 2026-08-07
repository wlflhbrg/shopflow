import AsyncStorage from '@react-native-async-storage/async-storage';

import { AsyncStorageProductHistoryRepository } from '@/src/features/products/history/async-storage-product-history-repository';
import type { ProductHistoryEntry } from '@/src/features/products/history/product-history-types';

const entries: ProductHistoryEntry[] = [
  {
    key: 'product:fruit-banana',
    productId: 'fruit-banana',
    displayName: 'Banane',
    normalizedName: 'banane',
    useCount: 3,
    lastUsedAt: '2026-08-04T20:00:00.000Z',
  },
];

describe('AsyncStorageProductHistoryRepository', () => {
  const repository = new AsyncStorageProductHistoryRepository();

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('returns an empty history when no saved state exists', async () => {
    await expect(repository.loadHistory()).resolves.toEqual([]);
  });

  it('saves and restores product history', async () => {
    await repository.saveHistory(entries);

    await expect(repository.loadHistory()).resolves.toEqual(entries);
  });

  it('filters malformed history entries while preserving valid ones', async () => {
    await AsyncStorage.setItem(
      '@shopflow/product-history/v1',
      JSON.stringify([...entries, { key: 'invalid', useCount: 0 }])
    );

    await expect(repository.loadHistory()).resolves.toEqual(entries);
  });

  it('falls back to an empty history for corrupt storage data', async () => {
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    await AsyncStorage.setItem('@shopflow/product-history/v1', '{');

    await expect(repository.loadHistory()).resolves.toEqual([]);
    expect(warning).toHaveBeenCalled();

    warning.mockRestore();
  });

  it('clears saved product history', async () => {
    await repository.saveHistory(entries);
    await repository.clearHistory();

    await expect(repository.loadHistory()).resolves.toEqual([]);
  });
});
