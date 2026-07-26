import { useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { searchProducts } from '@/src/features/products';
import type { Product } from '@/src/features/products';

export interface ProductAutocompleteProps {
  value: string;
  onChangeText: (value: string) => void;
  onSelectProduct: (product: Product) => void;
  onSubmitFreeText: () => void;
  placeholder?: string;
}

const normalizeText = (value: string): string =>
  value
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de-DE');

const getMatchingAlias = (product: Product, query: string): string | null => {
  const normalizedQuery = normalizeText(query);

  if (!normalizedQuery) {
    return null;
  }

  const matchingAlias = product.aliases
    .map((alias) => alias.trim())
    .filter((alias) => alias.length > 0)
    .filter((alias) => alias !== product.canonicalName)
    .find((alias) => normalizeText(alias).includes(normalizedQuery));

  return matchingAlias ?? null;
};

export function ProductAutocomplete({
  value,
  onChangeText,
  onSelectProduct,
  onSubmitFreeText,
  placeholder = 'Artikel hinzufügen',
}: ProductAutocompleteProps) {
  const trimmedValue = value.trim();

  const suggestions = useMemo(() => {
    if (!trimmedValue) {
      return [];
    }

    return searchProducts(trimmedValue, 5).map(({ product }) => ({
      product,
      alias: getMatchingAlias(product, trimmedValue),
    }));
  }, [trimmedValue]);

  const handleSubmit = () => {
    if (!trimmedValue) {
      return;
    }

    onSubmitFreeText();
  };

  const shouldShowSuggestions = Boolean(trimmedValue) && suggestions.length > 0;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.wrapper} keyboardVerticalOffset={0}>
      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8f9a96"
          style={styles.input}
          returnKeyType="done"
          blurOnSubmit={false}
          onSubmitEditing={handleSubmit}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Produkt oder Artikel hinzufügen"
          accessibilityHint="Tippen Sie einen Artikel oder wählen Sie einen Vorschlag aus"
        />

        {shouldShowSuggestions ? (
          <View style={styles.suggestionsContainer}>
            {suggestions.map(({ product, alias }) => (
              <Pressable
                key={product.id}
                onPress={() => onSelectProduct(product)}
                style={styles.suggestionRow}
                accessibilityRole="button"
                accessibilityLabel={`Produkt auswählen ${product.canonicalName}`}
                accessibilityHint="Fügt dieses Produkt zur Einkaufsliste hinzu">
                <Text style={styles.suggestionTitle}>{product.canonicalName}</Text>
                {alias ? <Text style={styles.suggestionSubtitle}>{alias}</Text> : null}
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
    zIndex: 10,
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
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 6,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    overflow: 'hidden',
  },
  suggestionRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  suggestionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
});
