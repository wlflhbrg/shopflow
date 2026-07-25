import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    FlatList,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { useShoppingLists } from '@/src/features/shopping-lists/shopping-list-context';

export default function ListDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lists, addItem, toggleItem } = useShoppingLists();
  const [newItemName, setNewItemName] = useState('');

  const list = lists.find((currentList) => currentList.id === id);

  if (!list) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.notFoundTitle}>Diese Einkaufsliste wurde nicht gefunden.</Text>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Zurück zur Übersicht">
            <Text style={styles.backButtonText}>Zurück zur Übersicht</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const uncheckedCount = list.items.filter((item) => !item.checked).length;

  const handleAddItem = () => {
    const trimmedName = newItemName.trim();

    if (!trimmedName) {
      return;
    }

    addItem(list.id, trimmedName);
    setNewItemName('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backLink}
          accessibilityRole="button"
          accessibilityLabel="Zurück">
          <Text style={styles.backLinkText}>Zurück</Text>
        </Pressable>

        <View style={styles.headerBlock}>
          <Text style={styles.title}>{list.title}</Text>
          <Text style={styles.storeName}>{list.storeName}</Text>
          <Text style={styles.count}>{uncheckedCount} offen</Text>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={newItemName}
            onChangeText={setNewItemName}
            placeholder="Artikel hinzufügen"
            placeholderTextColor="#8f9a96"
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={handleAddItem}
          />
          <Pressable
            onPress={handleAddItem}
            style={styles.addButton}
            accessibilityRole="button"
            accessibilityLabel="Artikel hinzufügen">
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        </View>

        <FlatList
          data={list.items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => toggleItem(list.id, item.id)}
              style={styles.itemRow}
              accessibilityRole="checkbox"
              accessibilityLabel={`Markiere ${item.name}`}>
              <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
                {item.checked ? <Text style={styles.checkmark}>✓</Text> : null}
              </View>
              <Text style={[styles.itemText, item.checked && styles.itemTextChecked]}>
                {item.name}
              </Text>
            </Pressable>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: '#f3f4f6',
  },
  backLink: {
    marginBottom: 12,
  },
  backLinkText: {
    color: '#2f9e44',
    fontSize: 15,
    fontWeight: '600',
  },
  headerBlock: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  storeName: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 4,
  },
  count: {
    fontSize: 14,
    color: '#2f9e44',
    fontWeight: '600',
    marginTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#2f9e44',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 24,
  },
  listContent: {
    paddingBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#2f9e44',
    borderColor: '#2f9e44',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  itemText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  itemTextChecked: {
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#2f9e44',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
