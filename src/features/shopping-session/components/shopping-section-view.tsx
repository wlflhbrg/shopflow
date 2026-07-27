import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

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
  const outgoingOpacity = useRef(new Animated.Value(1)).current;
  const outgoingTranslateX = useRef(new Animated.Value(0)).current;
  const incomingOpacity = useRef(new Animated.Value(1)).current;
  const incomingTranslateX = useRef(new Animated.Value(0)).current;
  const completedOpacity = useRef(new Animated.Value(0)).current;
  const finishedOpacity = useRef(new Animated.Value(0)).current;
  const previousSectionRef = useRef<ShoppingSessionSection<TItem> | null>(null);
  const [transitioningSection, setTransitioningSection] = useState<ShoppingSessionSection<TItem> | null>(null);

  useEffect(() => {
    if (!currentSection) {
      setTransitioningSection(null);
      outgoingOpacity.setValue(1);
      outgoingTranslateX.setValue(0);
      incomingOpacity.setValue(1);
      incomingTranslateX.setValue(0);
      previousSectionRef.current = null;
      return;
    }

    const previousSection = previousSectionRef.current;
    if (previousSection && previousSection.sectionId !== currentSection.sectionId) {
      setTransitioningSection(previousSection);
      incomingOpacity.setValue(0);
      incomingTranslateX.setValue(12);
      Animated.parallel([
        Animated.timing(outgoingOpacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(outgoingTranslateX, {
          toValue: -12,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(incomingOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(incomingTranslateX, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTransitioningSection(null);
        outgoingOpacity.setValue(1);
        outgoingTranslateX.setValue(0);
      });
    } else {
      setTransitioningSection(null);
      outgoingOpacity.setValue(1);
      outgoingTranslateX.setValue(0);
      incomingOpacity.setValue(1);
      incomingTranslateX.setValue(0);
    }

    previousSectionRef.current = currentSection;
  }, [currentSection, incomingOpacity, incomingTranslateX, outgoingOpacity, outgoingTranslateX]);

  useEffect(() => {
    if (status === 'sectionCompleted' || status === 'advancing') {
      Animated.timing(completedOpacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(completedOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [completedOpacity, status]);

  useEffect(() => {
    if (status === 'finished') {
      Animated.timing(finishedOpacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(finishedOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [finishedOpacity, status]);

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

      <Animated.Text style={[styles.completedText, { opacity: completedOpacity }]}>Bereich erledigt</Animated.Text>
      <Animated.Text style={[styles.completedText, { opacity: finishedOpacity }]}>Einkauf abgeschlossen</Animated.Text>

      <View style={styles.cardSurface}>
        {transitioningSection ? (
          <Animated.View
            style={[
              styles.transitionCard,
              {
                opacity: outgoingOpacity,
                transform: [{ translateX: outgoingTranslateX }],
              },
            ]}>
            <Text style={styles.transitionTitle}>{transitioningSection.sectionName}</Text>
            {transitioningSection.items.map((item, index) => renderItem(item, index))}
          </Animated.View>
        ) : null}

        <Animated.View
          style={[
            styles.transitionCard,
            {
              opacity: incomingOpacity,
              transform: [{ translateX: incomingTranslateX }],
            },
          ]}>
          <Text style={styles.transitionTitle}>{currentSection.sectionName}</Text>
          {currentSection.items.map((item, index) => renderItem(item, index))}
        </Animated.View>
      </View>

      <View style={styles.navigationRow}>
        {previousSection ? (
          <AnimatedNavButton
            label="Zurück"
            accessibilityLabel={`Zu vorheriger Sektion ${previousSection.sectionName}`}
            onPress={onPrevious}
          />
        ) : (
          <View style={styles.navButtonDisabled} />
        )}

        {nextSection ? (
          <AnimatedNavButton
            label="Weiter"
            accessibilityLabel={`Zu nächster Sektion ${nextSection.sectionName}`}
            onPress={onNext}
          />
        ) : (
          <View style={styles.navButtonDisabled} />
        )}
      </View>
    </View>
  );
}

function AnimatedNavButton({
  label,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const animateFeedback = (toValue: number) => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: toValue === 1 ? 1 : 0.9,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Animated.View style={[styles.navButtonWrapper, { opacity, transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateFeedback(0.97)}
        onPressOut={() => animateFeedback(1)}
        style={styles.navButton}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}>
        <Text style={styles.navButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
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
  cardSurface: {
    position: 'relative',
  },
  transitionCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  transitionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2f9e44',
    marginBottom: 8,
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
  navButtonWrapper: {
    flex: 1,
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
