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
  const animatedOpacity = useRef(new Animated.Value(1)).current;
  const animatedTranslateX = useRef(new Animated.Value(0)).current;
  const completedOpacity = useRef(new Animated.Value(0)).current;
  const finishedOpacity = useRef(new Animated.Value(0)).current;
  const [displayedSection, setDisplayedSection] = useState<ShoppingSessionSection<TItem> | null>(currentSection);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const previousSectionIdRef = useRef<string | null>(currentSection?.sectionId ?? null);

  useEffect(() => {
    if (!currentSection) {
      setDisplayedSection(null);
      setTransitionPhase('idle');
      animatedOpacity.setValue(1);
      animatedTranslateX.setValue(0);
      previousSectionIdRef.current = null;
      return;
    }

    if (previousSectionIdRef.current === currentSection.sectionId) {
      setDisplayedSection(currentSection);
      setTransitionPhase('idle');
      animatedOpacity.setValue(1);
      animatedTranslateX.setValue(0);
      return;
    }

    setTransitionPhase('out');
    animatedOpacity.setValue(1);
    animatedTranslateX.setValue(0);

    Animated.timing(animatedOpacity, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start(() => {
      setDisplayedSection(currentSection);
      animatedOpacity.setValue(0);
      animatedTranslateX.setValue(12);
      setTransitionPhase('in');
      Animated.parallel([
        Animated.timing(animatedOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(animatedTranslateX, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTransitionPhase('idle');
        animatedOpacity.setValue(1);
        animatedTranslateX.setValue(0);
      });
    });

    previousSectionIdRef.current = currentSection.sectionId;
  }, [currentSection, animatedOpacity, animatedTranslateX]);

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
        {displayedSection ? (
          <Animated.View
            style={[
              styles.transitionCard,
              transitionPhase === 'idle'
                ? { opacity: 1, transform: [{ translateX: 0 }] }
                : {
                    opacity: animatedOpacity,
                    transform: [{ translateX: animatedTranslateX }],
                  },
            ]}>
            {displayedSection.items.map((item, index) => renderItem(item, index))}
          </Animated.View>
        ) : null}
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
    width: '100%',
  },
  transitionCard: {
    width: '100%',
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
