import * as Haptics from 'expo-haptics';
import { Alert, Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { Screen } from '@/components/screen';
import { Text } from '@/components/ui/text';
import { formatChange, formatWeight, niceDate, sortWeights } from '@/lib/fit/logic';
import { removeWeight, useFit } from '@/lib/fit/store';
import { cn } from '@/lib/utils';

// Every weigh-in, newest first, with the change from the one before.
export default function Weights() {
  const { weights, unit } = useFit();
  const list = sortWeights(weights).reverse();

  return (
    <Screen>
      <Text variant="callout" className="text-muted-foreground">
        Press and hold one to remove it.
      </Text>
      {list.length ? (
        <Panel>
          {list.map((w, i) => {
            const before = list[i + 1];
            const d = before ? w.w10 - before.w10 : 0;
            return (
              <Pressable
                key={w.day}
                onLongPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  Alert.alert('Remove this weigh-in?', `${formatWeight(w.w10, unit)} on ${niceDate(w.day)}`, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Remove', style: 'destructive', onPress: () => removeWeight(w.day) },
                  ]);
                }}
                className={cn('min-h-14 flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
                <Text className="min-w-0 flex-1">{niceDate(w.day)}</Text>
                {before && d !== 0 ? (
                  <Text variant="callout" className={d < 0 ? 'text-brand-text' : 'text-muted-foreground'} style={{ fontVariant: ['tabular-nums'] }}>
                    {d < 0 ? '−' : '+'}
                    {formatChange(d, unit)}
                  </Text>
                ) : null}
                <Text className="w-24 text-right font-medium" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatWeight(w.w10, unit)}
                </Text>
              </Pressable>
            );
          })}
        </Panel>
      ) : (
        <View className="items-center py-section">
          <Text className="text-muted-foreground">No weigh-ins yet.</Text>
        </View>
      )}
    </Screen>
  );
}
