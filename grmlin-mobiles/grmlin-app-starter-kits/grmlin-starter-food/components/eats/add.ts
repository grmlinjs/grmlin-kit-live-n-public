import * as Haptics from 'expo-haptics';
import { Alert } from 'react-native';

import { restaurant } from '@/lib/eats/sample';
import { addToBasket, startNewBasket, useEats } from '@/lib/eats/store';
import type { BasketLine } from '@/lib/eats/types';

/**
 * Adds to the basket. If it holds another restaurant's food, asks first:
 * one restaurant per order. Calls `done` once it's in.
 */
export function tryAdd(restaurantId: string, line: Omit<BasketLine, 'key'>, current: ReturnType<typeof useEats>['basket'], done?: () => void) {
  if (addToBasket(restaurantId, line) === 'added') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    done?.();
    return;
  }
  const other = current.restaurantId ? restaurant(current.restaurantId)?.name : 'another restaurant';
  Alert.alert('Start a new basket?', `Your basket has food from ${other}. You can order from one restaurant at a time.`, [
    { text: 'Keep it', style: 'cancel' },
    {
      text: 'New basket',
      style: 'destructive',
      onPress: () => {
        startNewBasket(restaurantId, line);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        done?.();
      },
    },
  ]);
}
