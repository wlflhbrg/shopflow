import { Pressable, StyleSheet, Text, View } from 'react-native';

import { availableStores } from '@/src/features/stores/store-catalog';

type StoreSelectionListProps = {
  selectedStoreId: string | null;
  onSelectStore: (storeId: string) => void;
};

export function StoreSelectionList({ selectedStoreId, onSelectStore }: StoreSelectionListProps) {
  return (
    <View style={styles.container} accessibilityRole="radiogroup">
      {availableStores.map((store) => {
        const isSelected = store.id === selectedStoreId;

        return (
          <Pressable
            key={store.id}
            onPress={() => onSelectStore(store.id)}
            style={({ pressed }) => [
              styles.option,
              isSelected && styles.optionSelected,
              pressed && styles.optionPressed,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={`${store.name}, ${store.city}`}>
            <View style={[styles.radio, isSelected && styles.radioSelected]}>
              {isSelected ? <View style={styles.radioDot} /> : null}
            </View>
            <View style={styles.textBlock}>
              <Text style={styles.storeName}>{store.name}</Text>
              <Text style={styles.storeDetails}>{store.chain} · {store.city}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  option: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionSelected: {
    borderColor: '#2f9e44',
    backgroundColor: '#f0fdf4',
  },
  optionPressed: {
    opacity: 0.7,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#9ca3af',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#2f9e44',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2f9e44',
  },
  textBlock: {
    flex: 1,
  },
  storeName: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
  },
  storeDetails: {
    color: '#6b7280',
    fontSize: 13,
    marginTop: 2,
  },
});
