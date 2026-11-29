import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { Ring } from '@/components/fit/charts';
import { Text } from '@/components/ui/text';
import { dayDate, lastDays, shortDay } from '@/lib/fit/logic';
import type { Day } from '@/lib/fit/types';
import { cn } from '@/lib/utils';

/**
 * The last seven days, today on the right. Each day has a small ring for how
 * much of it was done (`fill`, 0 to 100). Tap a day to look back or fill it in.
 */
export function WeekStrip({ today, value, onChange, fill }: { today: Day; value: Day; onChange: (d: Day) => void; fill: (d: Day) => number }) {
  return (
    <View className="flex-row justify-between">
      {lastDays(today, 7).map((d) => {
        const on = d === value;
        return (
          <Pressable
            key={d}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(d);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={d === today ? 'Today' : dayDate(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
            className={cn('items-center gap-1 rounded-full px-1 py-2', on && 'bg-foreground')}>
            <Text variant="micro" className={cn('font-medium', on ? 'text-background' : 'text-muted-foreground')}>
              {d === today ? 'Today' : shortDay(d)}
            </Text>
            <Ring value={fill(d)} size={36} stroke={4}>
              <Text variant="caption" className={cn('font-semibold', on && 'text-background')}>
                {dayDate(d).getDate()}
              </Text>
            </Ring>
          </Pressable>
        );
      })}
    </View>
  );
}
