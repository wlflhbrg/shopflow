import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

interface ShoppingProgressProps {
  completedItemCount: number;
  totalItemCount: number;
  remainingItemCount: number;
  percentage: number;
}

export function ShoppingProgress({ completedItemCount, totalItemCount, remainingItemCount, percentage }: ShoppingProgressProps) {
  const safePercentage = Math.min(100, Math.max(0, Math.round(percentage)));
  const barWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(barWidth, {
      toValue: safePercentage,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [barWidth, safePercentage]);

  return (
    <View style={styles.container} accessible accessibilityLabel="Fortschritt des Einkaufs">
      <View style={styles.headerRow}>
        <Text style={styles.title}>{completedItemCount} von {totalItemCount} Artikeln</Text>
        <Text style={styles.percentage}>{safePercentage}%</Text>
      </View>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, { width: barWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />
      </View>
      {remainingItemCount > 0 ? (
        <Text style={styles.helperText}>Noch {remainingItemCount} Artikel</Text>
      ) : (
        <Text style={styles.helperText}>Einkauf abgeschlossen</Text>
      )}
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
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  percentage: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2f9e44',
  },
  barTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#2f9e44',
  },
  helperText: {
    marginTop: 8,
    fontSize: 13,
    color: '#6b7280',
  },
});
