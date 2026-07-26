import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProductHistoryEntry } from '@/src/features/products/history/product-history-types';

interface ProductQuickAddProps {
  recentProducts: ProductHistoryEntry[];
  frequentProducts: ProductHistoryEntry[];
  onSelectEntry: (entry: ProductHistoryEntry) => void;
  loading?: boolean;
}

export function ProductQuickAdd({
  recentProducts,
  frequentProducts,
  onSelectEntry,
  loading = false,
}: ProductQuickAddProps) {
  const visibleRecentProducts = recentProducts.slice(0, 6);
  const visibleFrequentProducts = frequentProducts.slice(0, 6);

  if (!loading && visibleRecentProducts.length === 0 && visibleFrequentProducts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {visibleRecentProducts.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading}>Zuletzt hinzugefügt</Text>
          <View style={styles.chipsRow}>
            {visibleRecentProducts.map((entry) => (
              <Pressable
                key={entry.key}
                onPress={() => onSelectEntry(entry)}
                style={styles.chip}
                accessibilityRole="button"
                accessibilityLabel={`Schnell hinzufügen ${entry.displayName}`}>
                <Text style={styles.chipText}>{entry.displayName}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {visibleFrequentProducts.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading}>Häufig gekauft</Text>
          <View style={styles.chipsRow}>
            {visibleFrequentProducts.map((entry) => (
              <Pressable
                key={entry.key}
                onPress={() => onSelectEntry(entry)}
                style={styles.chip}
                accessibilityRole="button"
                accessibilityLabel={`Schnell hinzufügen ${entry.displayName}`}>
                <Text style={styles.chipText}>{entry.displayName}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  section: {
    marginBottom: 8,
  },
  heading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4b5563',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 6,
  },
  chipText: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '600',
  },
});
