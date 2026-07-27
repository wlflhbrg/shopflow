import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ShoppingSessionSection, ShoppingSessionStatus } from '@/src/features/shopping-session/shopping-session-types';

interface ShoppingSectionViewProps<TItem> {
  currentSection: ShoppingSessionSection<TItem> | null;
  status: ShoppingSessionStatus;
  previousSection: ShoppingSessionSection<TItem> | null;
  nextSection: ShoppingSessionSection<TItem> | null;
  onPrevious: () => void;
  onNext: () => void;
  renderItem: (item: TItem, index: number) => React.ReactNode;
}

export function ShoppingSectionView<TItem>({
  currentSection,
  status,
  previousSection,
  nextSection,
  onPrevious,
  onNext,
  renderItem,
}: ShoppingSectionViewProps<TItem>) {
  if (!currentSection) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>Keine Artikel zum Einkaufen</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionName}>{currentSection.sectionName}</Text>
        <Text style={styles.countText}>
          {currentSection.completedItemCount} von {currentSection.totalItemCount}
        </Text>
      </View>

      {status === 'sectionCompleted' || status === 'advancing' ? (
        <Text style={styles.completedText}>Bereich erledigt</Text>
      ) : null}

      {status === 'finished' ? (
        <Text style={styles.completedText}>Einkauf abgeschlossen</Text>
      ) : null}

      <View style={styles.itemsList}>
        {currentSection.items.map((item, index) => renderItem(item, index))}
      </View>

      <View style={styles.navigationRow}>
        {previousSection ? (
          <Pressable
            onPress={onPrevious}
            style={styles.navButton}
            accessibilityRole="button"
            accessibilityLabel={`Zu vorheriger Sektion ${previousSection.sectionName}`}>
            <Text style={styles.navButtonText}>Zurück</Text>
          </Pressable>
        ) : (
          <View style={styles.navButtonDisabled} />
        )}

        {nextSection ? (
          <Pressable
            onPress={onNext}
            style={styles.navButton}
            accessibilityRole="button"
            accessibilityLabel={`Zu nächster Sektion ${nextSection.sectionName}`}>
            <Text style={styles.navButtonText}>Weiter</Text>
          </Pressable>
        ) : (
          <View style={styles.navButtonDisabled} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2f9e44',
  },
  completedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 10,
  },
  itemsList: {
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
  },
  navigationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    gap: 10,
  },
  navButton: {
    flex: 1,
    backgroundColor: '#2f9e44',
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  navButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  navButtonDisabled: {
    flex: 1,
    height: 42,
  },
});
