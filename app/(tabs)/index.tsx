import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useShoppingLists } from '@/src/features/shopping-lists/shopping-list-context';
import { StoreSelectionList } from '@/src/features/stores/components/store-selection-list';
import { getStoreDisplayName } from '@/src/features/stores/store-catalog';

export default function HomeScreen() {
  const router = useRouter();
  const {
    lists,
    isHydrated,
    storageError,
    retryHydration,
    createList,
    canUndo,
    undoLastAction,
    lastUndoMessage,
    dismissUndoMessage,
  } = useShoppingLists();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setNewListName('');
    setSelectedStoreId(null);
  };

  const handleCreateList = () => {
    const trimmedTitle = newListName.trim();

    if (!trimmedTitle || !selectedStoreId) {
      return;
    }

    createList(trimmedTitle, selectedStoreId);
    closeCreateModal();
  };

  const isCreateDisabled = !newListName.trim() || !selectedStoreId;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerBlock}>
          <Text style={styles.title}>ShopFlow</Text>
          <Text style={styles.subtitle}>Deine Einkaufslisten</Text>
        </View>

        {!isHydrated ? (
          <View style={styles.storageStateCard}>
            {storageError ? (
              <>
                <Text style={styles.storageStateTitle}>Listen konnten nicht geladen werden</Text>
                <Text style={styles.storageStateText}>{storageError}</Text>
                <Pressable
                  onPress={retryHydration}
                  style={styles.retryButton}
                  accessibilityRole="button"
                  accessibilityLabel="Erneut versuchen">
                  <Text style={styles.retryButtonText}>Erneut versuchen</Text>
                </Pressable>
              </>
            ) : (
              <>
                <ActivityIndicator color="#2f9e44" size="large" />
                <Text style={styles.storageStateText}>Einkaufslisten werden geladen …</Text>
              </>
            )}
          </View>
        ) : (
          <>
            {storageError ? (
              <View style={styles.storageWarning} accessibilityRole="alert">
                <Text style={styles.storageWarningText}>{storageError}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={() => setShowCreateModal(true)}
              style={styles.createButton}
              accessibilityRole="button"
              accessibilityLabel="Neue Liste">
              <Text style={styles.createButtonText}>Neue Liste</Text>
            </Pressable>

            {lists.length === 0 ? (
              <View style={styles.emptyStateCard}>
                <Text style={styles.emptyStateTitle}>Noch keine Listen vorhanden</Text>
                <Text style={styles.emptyStateText}>
                  Erstelle deine erste Einkaufsliste, um loszulegen.
                </Text>
              </View>
            ) : (
              <FlatList
                data={lists}
                keyExtractor={(list) => list.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => {
                  const uncheckedCount = item.items.filter((shoppingItem) => !shoppingItem.checked).length;

                  return (
                    <Pressable
                      onPress={() => router.push(`/list/${item.id}` as never)}
                      style={styles.listCard}
                      accessibilityRole="button"
                      accessibilityLabel={`Öffne Liste ${item.title}`}>
                      <View style={styles.cardHeader}>
                        <Text style={styles.listTitle}>{item.title}</Text>
                        <Text style={styles.listMeta}>{uncheckedCount} offen</Text>
                      </View>
                      <Text style={styles.storeName}>{getStoreDisplayName(item.storeId)}</Text>
                      <Text style={styles.itemSummary}>
                        {item.items.length} Artikel · {uncheckedCount} offen
                      </Text>
                      {item.completedTrips.length > 0 ? (
                        <Text style={styles.completedTripsSummary}>
                          {item.completedTrips.length === 1
                            ? '1 Einkauf abgeschlossen'
                            : `${item.completedTrips.length} Einkäufe abgeschlossen`}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            )}
            {canUndo ? (
              <View style={styles.undoBar}>
                <Text style={styles.undoText}>{lastUndoMessage ?? 'Letzte Aktion'}</Text>
                <Pressable
                  onPress={() => {
                    undoLastAction();
                    dismissUndoMessage();
                  }}
                  style={styles.undoButton}
                  accessibilityRole="button"
                  accessibilityLabel="Rückgängig machen">
                  <Text style={styles.undoButtonText}>Rückgängig</Text>
                </Pressable>
              </View>
            ) : null}
          </>
        )}
      </View>

      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={closeCreateModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Neue Einkaufsliste</Text>
            <TextInput
              value={newListName}
              onChangeText={setNewListName}
              placeholder="Name der Liste"
              placeholderTextColor="#8f9a96"
              style={styles.modalInput}
              returnKeyType="done"
              onSubmitEditing={handleCreateList}
            />
            <Text style={styles.modalLabel}>Markt auswählen</Text>
            <View style={styles.storeSelection}>
              <StoreSelectionList
                selectedStoreId={selectedStoreId}
                onSelectStore={setSelectedStoreId}
              />
            </View>
            <View style={styles.modalActions}>
              <Pressable
                onPress={closeCreateModal}
                style={styles.secondaryButton}
                accessibilityRole="button"
                accessibilityLabel="Abbrechen">
                <Text style={styles.secondaryButtonText}>Abbrechen</Text>
              </Pressable>
              <Pressable
                onPress={handleCreateList}
                disabled={isCreateDisabled}
                style={[styles.primaryButton, isCreateDisabled && styles.primaryButtonDisabled]}
                accessibilityRole="button"
                accessibilityState={{ disabled: isCreateDisabled }}
                accessibilityLabel="Einkaufsliste erstellen">
                <Text style={styles.primaryButtonText}>Erstellen</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  headerBlock: {
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 4,
  },
  createButton: {
    backgroundColor: '#2f9e44',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  storageStateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 12,
  },
  storageStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  storageStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#2f9e44',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  storageWarning: {
    backgroundColor: '#fff7ed',
    borderColor: '#fdba74',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  storageWarningText: {
    color: '#9a3412',
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 12,
  },
  listCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  listMeta: {
    fontSize: 13,
    color: '#2f9e44',
    fontWeight: '600',
  },
  storeName: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  itemSummary: {
    fontSize: 14,
    color: '#111827',
  },
  completedTripsSummary: {
    fontSize: 13,
    color: '#2f9e44',
    fontWeight: '600',
    marginTop: 5,
  },
  emptyStateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  undoBar: {
    marginTop: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  undoText: {
    flex: 1,
    fontSize: 13,
    color: '#111827',
    fontWeight: '600',
  },
  undoButton: {
    backgroundColor: '#2f9e44',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  undoButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(17, 24, 39, 0.35)',
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    fontSize: 15,
    color: '#111827',
  },
  modalLabel: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  storeSelection: {
    marginBottom: 18,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#f3f4f6',
  },
  secondaryButtonText: {
    color: '#374151',
    fontWeight: '600',
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#2f9e44',
  },
  primaryButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
