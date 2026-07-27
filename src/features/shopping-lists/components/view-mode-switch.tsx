import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ShoppingListViewMode } from '@/src/features/shopping-lists/view-mode/shopping-list-view-mode';

interface ViewModeSwitchProps {
  value: ShoppingListViewMode;
  onChange: (mode: ShoppingListViewMode) => void;
}

export function ViewModeSwitch({ value, onChange }: ViewModeSwitchProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onChange('planning')}
        style={[styles.option, value === 'planning' && styles.optionSelected]}
        accessibilityRole="button"
        accessibilityState={{ selected: value === 'planning' }}
        accessibilityLabel="Planen">
        <Text style={[styles.optionText, value === 'planning' && styles.optionTextSelected]}>Planen</Text>
      </Pressable>
      <Pressable
        onPress={() => onChange('shopping')}
        style={[styles.option, value === 'shopping' && styles.optionSelected]}
        accessibilityRole="button"
        accessibilityState={{ selected: value === 'shopping' }}
        accessibilityLabel="Einkaufen">
        <Text style={[styles.optionText, value === 'shopping' && styles.optionTextSelected]}>Einkaufen</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 999,
    padding: 4,
    marginBottom: 12,
  },
  option: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 999,
  },
  optionSelected: {
    backgroundColor: '#ffffff',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  optionTextSelected: {
    color: '#111827',
  },
});
