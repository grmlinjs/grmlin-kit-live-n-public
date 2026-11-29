import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { StarIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { restaurant } from '@/lib/eats/sample';
import { rateOrder, useEats } from '@/lib/eats/store';
import { useColorScheme } from '@/lib/useColorScheme';

const WORDS = ['', 'Not good', 'Could be better', 'Fine', 'Good', 'Loved it'];

export default function Rate() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useEats();
  const { colors } = useColorScheme();
  const o = orders.find((x) => x.id === id);
  const [stars, setStars] = React.useState(o?.rating ?? 0);
  if (!o) return null;
  return (
    <Sheet title={`How was ${restaurant(o.restaurantId)?.name}?`}>
      <View className="items-center gap-item">
        <View className="flex-row gap-group">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable
              key={n}
              onPress={() => {
                Haptics.selectionAsync();
                setStars(n);
              }}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={`${n} ${n === 1 ? 'star' : 'stars'}`}
              accessibilityState={{ selected: n === stars }}>
              <Icon as={StarIcon} size={40} className={n <= stars ? 'text-warning' : 'text-muted-foreground'} fill={n <= stars ? colors.warning : 'none'} />
            </Pressable>
          ))}
        </View>
        <Text className="text-muted-foreground">{WORDS[stars] || 'Tap a star'}</Text>
      </View>
      <Button
        size="lg"
        disabled={!stars}
        onPress={() => {
          rateOrder(o.id, stars);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.back();
        }}>
        <Text>Send rating</Text>
      </Button>
    </Sheet>
  );
}
