import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { addDays, dayDate, monthGrid } from '@/lib/stays/logic';
import type { Day } from '@/lib/stays/types';
import { cn } from '@/lib/utils';

const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * Months, one under the other. Tap a day to start, another to finish.
 * `blocked`: nights that can't be picked (taken). Days before `from` are greyed.
 */
export function RangeCalendar({
  from,
  months = 6,
  start,
  end,
  onChange,
  blocked,
}: {
  from: Day;
  months?: number;
  start: Day | null;
  end: Day | null;
  onChange: (start: Day | null, end: Day | null) => void;
  blocked?: (d: Day) => boolean;
}) {
  const first = dayDate(from);
  const list = Array.from({ length: months }, (_, i) => new Date(first.getFullYear(), first.getMonth() + i, 1, 12));

  const tap = (d: Day) => {
    Haptics.selectionAsync();
    // A first tap, or a tap before the start, starts again.
    if (!start || end || d <= start) return onChange(d, null);
    // Can't stay across a taken night.
    for (let x = start; x < d; x = addDays(x, 1)) if (blocked?.(x)) return onChange(d, null);
    onChange(start, d);
  };

  return (
    <View className="gap-section">
      {list.map((m) => (
        <View key={`${m.getFullYear()}-${m.getMonth()}`} className="gap-group">
          <Text variant="subheading">{m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</Text>
          <View className="flex-row">
            {WEEK.map((w, i) => (
              <Text key={i} variant="caption" className="flex-1 text-center text-muted-foreground">
                {w}
              </Text>
            ))}
          </View>
          {monthGrid(m.getFullYear(), m.getMonth()).map((week, wi) => (
            <View key={wi} className="flex-row">
              {week.map((d, di) => {
                if (!d) return <View key={di} className="h-11 flex-1" />;
                const past = d < from;
                const taken = !past && !!blocked?.(d);
                const isStart = d === start;
                const isEnd = d === end;
                const inside = !!start && !!end && d > start && d < end;
                const off = past || (taken && !(start && !end && d > start));
                return (
                  <View key={di} className={cn('h-11 flex-1', inside && 'bg-muted', isStart && end && 'rounded-l-full bg-muted', isEnd && 'rounded-r-full bg-muted')}>
                    <Pressable
                      disabled={off}
                      onPress={() => tap(d)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isStart || isEnd, disabled: off }}
                      accessibilityLabel={`${dayDate(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}${taken ? ', taken' : ''}`}
                      className={cn('size-11 items-center justify-center self-center rounded-full', (isStart || isEnd) && 'bg-foreground')}>
                      <Text variant="callout" className={cn('font-medium', (isStart || isEnd) && 'text-background', off && 'text-muted-foreground opacity-50', taken && 'line-through')}>
                        {dayDate(d).getDate()}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

