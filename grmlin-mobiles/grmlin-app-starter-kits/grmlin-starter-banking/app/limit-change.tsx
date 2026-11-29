import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { Sheet } from '@/components/bank/sheet';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { setLimit, useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';
import { useColorScheme } from '@/lib/useColorScheme';

const RANGE = { daily: [50_000, 1_000_000, 50_000], monthly: [100_000, 5_000_000, 100_000] } as const;

export default function LimitChange() {
  const { which = 'daily' } = useLocalSearchParams<{ which?: 'daily' | 'monthly' }>();
  const { limits } = useBank();
  const { colors } = useColorScheme();
  const [min, max, step] = RANGE[which];
  const [value, setValue] = React.useState(limits[which].limitCents);

  return (
    <Sheet
      title={which === 'daily' ? 'Daily limit' : 'Monthly limit'}
      description="The most your cards can spend or withdraw. Changes apply straight away.">
      <View className="gap-item">
        <Text variant="display" className="text-center" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCents(value, { whole: true })}
        </Text>
        <Slider
          minimumValue={min}
          maximumValue={max}
          step={step}
          value={value}
          onValueChange={(v) => {
            if (v !== value) Haptics.selectionAsync();
            setValue(v);
          }}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.muted}
          thumbTintColor={colors.primary}
          accessibilityLabel="Limit"
        />
        <View className="flex-row justify-between">
          <Text variant="caption" className="text-muted-foreground">
            {formatCents(min, { whole: true })}
          </Text>
          <Text variant="caption" className="text-muted-foreground">
            {formatCents(max, { whole: true })}
          </Text>
        </View>
      </View>
      <Button
        size="lg"
        onPress={() => {
          setLimit(which, value);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.back();
        }}>
        <Text>Save limit</Text>
      </Button>
    </Sheet>
  );
}
