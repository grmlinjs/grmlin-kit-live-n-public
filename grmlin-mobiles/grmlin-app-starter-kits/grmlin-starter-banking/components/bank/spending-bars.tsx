import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Text } from '@/components/ui/text';
import { formatCompact } from '@/lib/money';
import { cn } from '@/lib/utils';

const MAX = 150;

function Bar({ cents, max, index, current }: { cents: number; max: number; index: number; current: boolean }) {
  const h = useSharedValue(0);
  useEffect(() => {
    h.value = withDelay(index * 70, withTiming((cents / max) * MAX, { duration: 700 }));
  }, [cents, max, index, h]);
  const style = useAnimatedStyle(() => ({ height: Math.max(h.value, 8) }));
  return (
    <View className="flex-1 items-center gap-group">
      <Text variant="caption" className={cn(current ? 'text-foreground' : 'text-muted-foreground')}>
        {formatCompact(cents)}
      </Text>
      <View style={{ height: MAX }} className="w-full justify-end">
        <Animated.View style={style} className={cn('w-full rounded-full', current ? 'bg-primary' : 'bg-muted')} />
      </View>
    </View>
  );
}

/** Spending per month; this month in green. The bars grow in when shown. */
export function SpendingBars({ data }: { data: { month: string; cents: number }[] }) {
  const max = Math.max(...data.map((d) => d.cents));
  return (
    <View className="gap-group">
      <View className="flex-row items-end gap-2.5">
        {data.map((d, i) => (
          <Bar key={d.month + i} cents={d.cents} max={max} index={i} current={i === data.length - 1} />
        ))}
      </View>
      <View className="flex-row gap-2.5">
        {data.map((d, i) => (
          <Text key={d.month + i} variant="caption" className="flex-1 text-center text-muted-foreground">
            {d.month}
          </Text>
        ))}
      </View>
    </View>
  );
}
