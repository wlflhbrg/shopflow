import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ProductAutocomplete } from '@/src/features/products/components/product-autocomplete';
import { ProductQuickAdd } from '@/src/features/products/components/product-quick-add';
import { useProductHistory } from '@/src/features/products/history/use-product-history';
import { useShoppingLists } from '@/src/features/shopping-lists/shopping-list-context';
import { ViewModeSwitch } from '@/src/features/shopping-lists/components/view-mode-switch';
import { getShoppingItemMoveAvailability } from '@/src/features/shopping-lists/shopping-list-operations';
import {
  MAX_SHOPPING_ITEM_QUANTITY,
  MIN_SHOPPING_ITEM_QUANTITY,
  type ShoppingItem,
} from '@/src/features/shopping-lists/shopping-list-types';
import type { ShoppingListViewMode } from '@/src/features/shopping-lists/view-mode/shopping-list-view-mode';
import { ShoppingProgress } from '@/src/features/shopping-session/components/shopping-progress';
import { ShoppingSectionView } from '@/src/features/shopping-session/components/shopping-section-view';
import { useShoppingSession } from '@/src/features/shopping-session/use-shopping-session';
import { StoreSelectionList } from '@/src/features/stores/components/store-selection-list';
import { getStoreById, getStoreDisplayName } from '@/src/features/stores/store-catalog';
import { groupShoppingItemsByStoreSection } from '@/src/features/stores/store-section-sorter';

export default function ListDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    lists,
    isHydrated,
    storageError,
    retryHydration,
    setListStore,
    addItem,
    updateItem,
    moveItem,
    toggleItem,
    deleteItem,
    deleteList,
    canUndo,
    undoLastAction,
    lastUndoMessage,
    dismissUndoMessage,
  } = useShoppingLists();
  const { isHistoryHydrated, recentProducts, frequentProducts, recordProductUsage } = useProductHistory();
  const [newItemName, setNewItemName] = useState('');
  const [isAddingQuickEntry, setIsAddingQuickEntry] = useState(false);
  const [viewMode, setViewMode] = useState<ShoppingListViewMode>('planning');
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);
  const [editItemName, setEditItemName] = useState('');
  const [editItemQuantity, setEditItemQuantity] = useState('1');

  const list = lists.find((currentList) => currentList.id === id);
  const uncheckedCount = list?.items.filter((item) => !item.checked).length ?? 0;
  const selectedStore = getStoreById(list?.storeId ?? null);

  const groupedSections = useMemo(() => {
    if (!selectedStore || !list) {
      return null;
    }

    return groupShoppingItemsByStoreSection(list.items, selectedStore);
  }, [selectedStore, list]);

  const session = useShoppingSession(
    groupedSections ?? [],
    viewMode
  );

  if (!isHydrated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.container, styles.centeredContainer]}>
          {storageError ? (
            <>
              <Text style={styles.notFoundTitle}>{storageError}</Text>
              <Pressable
                onPress={retryHydration}
                style={styles.backButton}
                accessibilityRole="button"
                accessibilityLabel="Erneut versuchen">
                <Text style={styles.backButtonText}>Erneut versuchen</Text>
              </Pressable>
            </>
          ) : (
            <>
              <ActivityIndicator color="#2f9e44" size="large" />
              <Text style={styles.loadingText}>Einkaufsliste wird geladen …</Text>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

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

  const handleAddItem = () => {
    const trimmedName = newItemName.trim();

    if (!trimmedName) {
      return;
    }

    addItem(list.id, trimmedName);
    void recordProductUsage({ displayName: trimmedName });
    setNewItemName('');
  };

  const handleSelectQuickEntry = async (entry: { displayName: string; productId: string | null }) => {
    if (isAddingQuickEntry) {
      return;
    }

    setIsAddingQuickEntry(true);
    addItem(list.id, entry.displayName);
    await recordProductUsage({ productId: entry.productId ?? undefined, displayName: entry.displayName });
    setNewItemName('');
    setIsAddingQuickEntry(false);
  };

  const handleSelectProduct = async (product: { canonicalName: string; id: string }) => {
    addItem(list.id, product.canonicalName);
    await recordProductUsage({ productId: product.id, displayName: product.canonicalName });
    setNewItemName('');
  };

  const handleDeleteList = () => {
    Alert.alert(
      'Liste löschen?',
      `„${list.title}“ und alle enthaltenen Artikel werden gelöscht.`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Liste löschen',
          style: 'destructive',
          onPress: () => {
            deleteList(list.id);
            router.replace('/' as never);
          },
        },
      ]
    );
  };

  const openItemEditor = (item: ShoppingItem) => {
    setEditingItem(item);
    setEditItemName(item.name);
    setEditItemQuantity(String(item.quantity));
  };

  const closeItemEditor = () => {
    setEditingItem(null);
    setEditItemName('');
    setEditItemQuantity('1');
  };

  const parsedEditItemQuantity = Number(editItemQuantity);
  const isEditItemValid = Boolean(
    editItemName.trim() &&
    Number.isInteger(parsedEditItemQuantity) &&
    parsedEditItemQuantity >= MIN_SHOPPING_ITEM_QUANTITY &&
    parsedEditItemQuantity <= MAX_SHOPPING_ITEM_QUANTITY
  );

  const changeEditItemQuantity = (difference: number) => {
    const currentQuantity = Number.isInteger(parsedEditItemQuantity)
      ? parsedEditItemQuantity
      : MIN_SHOPPING_ITEM_QUANTITY;
    const nextQuantity = Math.min(
      MAX_SHOPPING_ITEM_QUANTITY,
      Math.max(MIN_SHOPPING_ITEM_QUANTITY, currentQuantity + difference)
    );
    setEditItemQuantity(String(nextQuantity));
  };

  const handleSaveItemEdit = () => {
    if (!editingItem || !isEditItemValid) {
      return;
    }

    updateItem(list.id, editingItem.id, editItemName, parsedEditItemQuantity);
    closeItemEditor();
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
          <View style={styles.titleRow}>
            <Text style={styles.title}>{list.title}</Text>
            <Pressable
              onPress={handleDeleteList}
              style={({ pressed }) => [styles.deleteListButton, pressed && styles.deleteButtonPressed]}
              accessibilityRole="button"
              accessibilityLabel={`Liste ${list.title} löschen`}>
              <Text style={styles.deleteListButtonText}>Liste löschen</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => setShowStoreModal(true)}
            style={({ pressed }) => [
              styles.storeSelectorButton,
              pressed && styles.storeSelectorButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Markt ändern. Aktuell ${getStoreDisplayName(list.storeId)}`}
            accessibilityHint="Öffnet die Marktauswahl">
            <View style={styles.storeSelectorText}>
              <Text style={styles.storeSelectorLabel}>Markt</Text>
              <Text style={styles.storeName} numberOfLines={1}>
                {getStoreDisplayName(list.storeId)}
              </Text>
            </View>
            <Text style={styles.changeStoreText}>Auswahl öffnen</Text>
          </Pressable>
          <Text style={styles.count}>{uncheckedCount} offen</Text>
        </View>

        {storageError ? (
          <View style={styles.storageWarning} accessibilityRole="alert">
            <Text style={styles.storageWarningText}>{storageError}</Text>
          </View>
        ) : null}

        {selectedStore ? (
          <ViewModeSwitch value={viewMode} onChange={setViewMode} />
        ) : (
          <View style={styles.unsupportedModeNotice}>
            <Text style={styles.unsupportedModeText}>
              {list.storeId
                ? 'Dieser Markt wird noch nicht unterstützt. Bitte wähle einen verfügbaren Markt.'
                : 'Wähle einen Markt aus, um den Einkaufsmodus zu verwenden.'}
            </Text>
          </View>
        )}

        {viewMode === 'shopping' && selectedStore ? (
          <>
            <ShoppingProgress
              completedItemCount={session.session.progress.completedItemCount}
              totalItemCount={session.session.progress.totalItemCount}
              remainingItemCount={session.session.progress.remainingItemCount}
              percentage={session.session.progress.percentage}
            />
            <ShoppingSectionView
              currentSection={session.session.currentSection}
              status={session.status}
              previousSection={session.session.previousSection}
              nextSection={session.session.nextSection}
              onPrevious={session.goToPreviousSection}
              onNext={session.goToNextSection}
              renderItem={(shoppingItem, index) => (
                <ShoppingItemRow
                  key={`${shoppingItem.id}-${index}`}
                  item={shoppingItem}
                  onToggle={() => toggleItem(list.id, shoppingItem.id)}
                  onEdit={() => openItemEditor(shoppingItem)}
                  onDelete={() => deleteItem(list.id, shoppingItem.id)}
                />
              )}
            />
          </>
        ) : null}

        {viewMode === 'planning' ? (
          <>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              keyboardVerticalOffset={0}
              style={styles.inputRow}>
              <View style={styles.autocompleteWrapper}>
                <ProductAutocomplete
                  value={newItemName}
                  onChangeText={setNewItemName}
                  onSelectProduct={handleSelectProduct}
                  onSubmitFreeText={handleAddItem}
                  placeholder="Artikel hinzufügen"
                />
              </View>
              <Pressable
                onPress={handleAddItem}
                style={styles.addButton}
                accessibilityRole="button"
                accessibilityLabel="Artikel hinzufügen">
                <Text style={styles.addButtonText}>+</Text>
              </Pressable>
            </KeyboardAvoidingView>

            {!newItemName.trim() && !isHistoryHydrated ? null : (
              <ProductQuickAdd
                recentProducts={recentProducts}
                frequentProducts={frequentProducts}
                onSelectEntry={handleSelectQuickEntry}
                loading={!isHistoryHydrated}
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

            {selectedStore ? (
              <View style={styles.noticeCard}>
                <Text style={styles.noticeTitle}>Vorläufige Sortierung für {selectedStore.name}</Text>
                <Text style={styles.noticeText}>
                  Die Bereiche folgen dem Markt. Mit den Pfeilen sortierst du Artikel innerhalb
                  eines Bereichs. Die genaue Route wird noch im Markt geprüft.
                </Text>
              </View>
            ) : null}

            {selectedStore && groupedSections ? (
              <FlatList
                data={groupedSections}
                keyExtractor={({ section }) => section.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                  <View style={styles.sectionBlock}>
                    <Text style={styles.sectionTitle}>{item.section.name}</Text>
                    {item.items.map((shoppingItem) => {
                      const moveAvailability = getShoppingItemMoveAvailability(
                        list.items,
                        shoppingItem.id,
                        selectedStore
                      );

                      return (
                        <ShoppingItemRow
                          key={shoppingItem.id}
                          item={shoppingItem}
                          showOrderingControls
                          canMoveUp={moveAvailability.canMoveUp}
                          canMoveDown={moveAvailability.canMoveDown}
                          onMoveUp={() => moveItem(list.id, shoppingItem.id, 'up')}
                          onMoveDown={() => moveItem(list.id, shoppingItem.id, 'down')}
                          onToggle={() => toggleItem(list.id, shoppingItem.id)}
                          onEdit={() => openItemEditor(shoppingItem)}
                          onDelete={() => deleteItem(list.id, shoppingItem.id)}
                        />
                      );
                    })}
                  </View>
                )}
              />
            ) : (
              <FlatList
                data={list.items}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => {
                  const moveAvailability = getShoppingItemMoveAvailability(
                    list.items,
                    item.id,
                    null
                  );

                  return (
                    <ShoppingItemRow
                      key={item.id}
                      item={item}
                      showOrderingControls
                      canMoveUp={moveAvailability.canMoveUp}
                      canMoveDown={moveAvailability.canMoveDown}
                      onMoveUp={() => moveItem(list.id, item.id, 'up')}
                      onMoveDown={() => moveItem(list.id, item.id, 'down')}
                      onToggle={() => toggleItem(list.id, item.id)}
                      onEdit={() => openItemEditor(item)}
                      onDelete={() => deleteItem(list.id, item.id)}
                    />
                  );
                }}
              />
            )}
          </>
        ) : null}
      </View>

      <Modal
        visible={showStoreModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStoreModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Markt auswählen</Text>
            <Text style={styles.modalText}>
              Aktuell ist REWE Sachsenheim der einzige unterstützte Referenzmarkt. Weitere
              Filialen folgen, sobald ihre Regalreihenfolge verlässlich erfasst ist.
            </Text>
            <StoreSelectionList
              selectedStoreId={list.storeId}
              onSelectStore={(storeId) => {
                setListStore(list.id, storeId);
                setViewMode('planning');
                setShowStoreModal(false);
              }}
            />
            <Pressable
              onPress={() => setShowStoreModal(false)}
              style={[styles.modalCancelButton, styles.storeModalCancelButton]}
              accessibilityRole="button"
              accessibilityLabel="Marktauswahl abbrechen">
              <Text style={styles.modalCancelButtonText}>Abbrechen</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={editingItem !== null}
        transparent
        animationType="fade"
        onRequestClose={closeItemEditor}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Artikel bearbeiten</Text>

            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput
              value={editItemName}
              onChangeText={setEditItemName}
              autoFocus
              maxLength={80}
              returnKeyType="done"
              onSubmitEditing={handleSaveItemEdit}
              style={styles.editNameInput}
              accessibilityLabel="Artikelname"
            />

            <Text style={styles.fieldLabel}>Menge</Text>
            <View style={styles.quantityEditor}>
              <Pressable
                onPress={() => changeEditItemQuantity(-1)}
                disabled={parsedEditItemQuantity <= MIN_SHOPPING_ITEM_QUANTITY}
                style={({ pressed }) => [
                  styles.quantityButton,
                  parsedEditItemQuantity <= MIN_SHOPPING_ITEM_QUANTITY && styles.quantityButtonDisabled,
                  pressed && styles.quantityButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: parsedEditItemQuantity <= MIN_SHOPPING_ITEM_QUANTITY,
                }}
                accessibilityLabel="Menge verringern">
                <Text style={styles.quantityButtonText}>−</Text>
              </Pressable>
              <TextInput
                value={editItemQuantity}
                onChangeText={(value) => setEditItemQuantity(value.replace(/[^0-9]/g, ''))}
                keyboardType="number-pad"
                maxLength={3}
                selectTextOnFocus
                style={styles.quantityInput}
                accessibilityLabel="Menge"
              />
              <Pressable
                onPress={() => changeEditItemQuantity(1)}
                disabled={parsedEditItemQuantity >= MAX_SHOPPING_ITEM_QUANTITY}
                style={({ pressed }) => [
                  styles.quantityButton,
                  parsedEditItemQuantity >= MAX_SHOPPING_ITEM_QUANTITY && styles.quantityButtonDisabled,
                  pressed && styles.quantityButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: parsedEditItemQuantity >= MAX_SHOPPING_ITEM_QUANTITY,
                }}
                accessibilityLabel="Menge erhöhen">
                <Text style={styles.quantityButtonText}>+</Text>
              </Pressable>
            </View>
            {!isEditItemValid ? (
              <Text style={styles.validationText}>Name und Menge von 1 bis 999 eingeben.</Text>
            ) : null}

            <View style={styles.modalActions}>
              <Pressable
                onPress={closeItemEditor}
                style={styles.modalCancelButton}
                accessibilityRole="button"
                accessibilityLabel="Bearbeiten abbrechen">
                <Text style={styles.modalCancelButtonText}>Abbrechen</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveItemEdit}
                disabled={!isEditItemValid}
                style={({ pressed }) => [
                  styles.modalSaveButton,
                  !isEditItemValid && styles.modalSaveButtonDisabled,
                  pressed && styles.modalSaveButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityState={{ disabled: !isEditItemValid }}
                accessibilityLabel="Artikeländerungen speichern">
                <Text style={styles.modalSaveButtonText}>Speichern</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function ShoppingItemRow({
  item,
  onToggle,
  onEdit,
  onDelete,
  showOrderingControls = false,
  canMoveUp = false,
  canMoveDown = false,
  onMoveUp,
  onMoveDown,
}: {
  item: ShoppingItem;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  showOrderingControls?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateCheckbox = () => {
    if (item.checked) {
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.08,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  return (
    <View style={styles.itemRow}>
      <Pressable
        onPress={() => {
          onToggle();
          animateCheckbox();
        }}
        style={styles.itemToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={`${item.name} ${item.checked ? 'wieder öffnen' : 'abhaken'}`}>
        <Animated.View
          style={[
            styles.checkbox,
            item.checked && styles.checkboxChecked,
            { transform: [{ scale }] },
          ]}>
          {item.checked ? <Text style={styles.checkmark}>✓</Text> : null}
        </Animated.View>
        <View style={styles.itemDetails}>
          <Text style={[styles.itemText, item.checked && styles.itemTextChecked]}>{item.name}</Text>
          <Text style={[styles.itemQuantity, item.checked && styles.itemQuantityChecked]}>
            Menge: {item.quantity}
          </Text>
        </View>
      </Pressable>
      <View style={styles.itemActions}>
        {showOrderingControls ? (
          <View style={styles.reorderActions}>
            <Pressable
              onPress={onMoveUp}
              disabled={!canMoveUp}
              hitSlop={4}
              style={({ pressed }) => [
                styles.reorderButton,
                !canMoveUp && styles.reorderButtonDisabled,
                pressed && canMoveUp && styles.itemActionPressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canMoveUp }}
              accessibilityLabel={`${item.name} nach oben verschieben`}>
              <Text style={[styles.reorderButtonText, !canMoveUp && styles.reorderButtonTextDisabled]}>
                ↑
              </Text>
            </Pressable>
            <Pressable
              onPress={onMoveDown}
              disabled={!canMoveDown}
              hitSlop={4}
              style={({ pressed }) => [
                styles.reorderButton,
                !canMoveDown && styles.reorderButtonDisabled,
                pressed && canMoveDown && styles.itemActionPressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canMoveDown }}
              accessibilityLabel={`${item.name} nach unten verschieben`}>
              <Text
                style={[
                  styles.reorderButtonText,
                  !canMoveDown && styles.reorderButtonTextDisabled,
                ]}>
                ↓
              </Text>
            </Pressable>
          </View>
        ) : null}
        <Pressable
          onPress={onEdit}
          hitSlop={6}
          style={({ pressed }) => [styles.editItemButton, pressed && styles.itemActionPressed]}
          accessibilityRole="button"
          accessibilityLabel={`${item.name} bearbeiten`}>
          <Text style={styles.editItemButtonText}>Bearbeiten</Text>
        </Pressable>
        <Pressable
          onPress={onDelete}
          hitSlop={6}
          style={({ pressed }) => [styles.deleteItemButton, pressed && styles.itemActionPressed]}
          accessibilityRole="button"
          accessibilityLabel={`${item.name} löschen`}>
          <Text style={styles.deleteItemButtonText}>Löschen</Text>
        </Pressable>
      </View>
    </View>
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
  centeredContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  loadingText: {
    fontSize: 14,
    color: '#6b7280',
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  deleteListButton: {
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  deleteListButtonText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteButtonPressed: {
    opacity: 0.55,
  },
  unsupportedModeNotice: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  unsupportedModeText: {
    fontSize: 13,
    color: '#6b7280',
  },
  storeName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  storeSelectorButton: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  storeSelectorButtonPressed: {
    backgroundColor: '#f0fdf4',
    borderColor: '#2f9e44',
  },
  storeSelectorText: {
    flex: 1,
  },
  storeSelectorLabel: {
    color: '#6b7280',
    fontSize: 12,
    marginBottom: 2,
  },
  changeStoreText: {
    color: '#2f9e44',
    fontSize: 13,
    fontWeight: '700',
  },
  count: {
    fontSize: 14,
    color: '#2f9e44',
    fontWeight: '600',
    marginTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  autocompleteWrapper: {
    flex: 1,
    minHeight: 46,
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
  undoBar: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  undoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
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
  noticeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  noticeText: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  sectionBlock: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2f9e44',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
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
  itemToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 24,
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
  },
  itemTextChecked: {
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  itemDetails: {
    flex: 1,
  },
  itemQuantity: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 2,
  },
  itemQuantityChecked: {
    color: '#9ca3af',
  },
  itemActions: {
    alignItems: 'flex-end',
    gap: 2,
    marginLeft: 8,
  },
  reorderActions: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 2,
  },
  reorderButton: {
    width: 36,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dcfce7',
  },
  reorderButtonDisabled: {
    backgroundColor: '#f3f4f6',
  },
  reorderButtonText: {
    color: '#166534',
    fontSize: 19,
    fontWeight: '800',
  },
  reorderButtonTextDisabled: {
    color: '#cbd5e1',
  },
  editItemButton: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  editItemButtonText: {
    color: '#2f9e44',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteItemButton: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  deleteItemButtonText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '700',
  },
  itemActionPressed: {
    backgroundColor: '#f3f4f6',
    opacity: 0.65,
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
    color: '#111827',
    fontSize: 20,
    fontWeight: '700',
  },
  modalText: {
    color: '#6b7280',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  modalCancelButton: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  modalCancelButtonText: {
    color: '#374151',
    fontWeight: '700',
  },
  storeModalCancelButton: {
    alignSelf: 'flex-end',
    marginTop: 16,
  },
  fieldLabel: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
  },
  editNameInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    color: '#111827',
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  quantityEditor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quantityButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dcfce7',
  },
  quantityButtonDisabled: {
    backgroundColor: '#f3f4f6',
    opacity: 0.55,
  },
  quantityButtonPressed: {
    opacity: 0.65,
  },
  quantityButtonText: {
    color: '#166534',
    fontSize: 24,
    fontWeight: '700',
  },
  quantityInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    backgroundColor: '#ffffff',
  },
  validationText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  modalSaveButton: {
    backgroundColor: '#2f9e44',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalSaveButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  modalSaveButtonPressed: {
    opacity: 0.7,
  },
  modalSaveButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
