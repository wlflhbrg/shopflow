export interface ProductHistoryEntry {
  key: string;
  productId: string | null;
  displayName: string;
  normalizedName: string;
  useCount: number;
  lastUsedAt: string;
}
