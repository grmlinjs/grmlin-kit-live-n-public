import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { balanceSeries } from '@/lib/bank/sample';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

export type Period = '1W' | '1M' | '3M' | '1Y';
const PERIODS: Period[] = ['1W', '1M', '3M', '1Y'];

// A smooth line through the points (monotone-ish curve), and the area under it.
function paths(values: number[], w: number, h: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 8 - ((v - min) / span) * (h - 24)] as const);
  let line = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    const cx = (x0 + x1) / 2;
    line += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return { line, area: `${line} L${w},${h} L0,${h} Z` };
}

/** The balance over time, with 1W / 1M / 3M / 1Y. Hidden balance → no shape either. */
export function BalanceChart({ balanceCents, hidden }: { balanceCents: number; hidden: boolean }) {
  const { colors } = useColorScheme();
  const [period, setPeriod] = React.useState<Period>('1M');
  const [width, setWidth] = React.useState(0);
  const height = 160;
  const values = React.useMemo(() => balanceSeries(period, balanceCents), [period, balanceCents]);
  const { line, area } = width ? paths(values, width, height) : { line: '', area: '' };

  return (
    <View className="gap-item">
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width && !hidden ? (
          <Animated.View key={period} entering={FadeIn.duration(350)}>
            <Svg width={width} height={height}>
              <Defs>
                <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.primary} stopOpacity={0.28} />
                  <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Path d={area} fill="url(#fill)" />
              <Path d={line} stroke={colors.primary} strokeWidth={3} fill="none" strokeLinecap="round" />
            </Svg>
          </Animated.View>
        ) : null}
        {hidden ? (
          <View className="flex-1 items-center justify-center rounded-card bg-muted">
            <Text variant="callout" className="text-muted-foreground">
              Chart hidden with your balance
            </Text>
          </View>
        ) : null}
      </View>
      <View className="flex-row gap-group self-center rounded-full bg-muted p-1">
        {PERIODS.map((p) => (
          <Pressable
            key={p}
            onPress={() => setPeriod(p)}
            accessibilityRole="button"
            accessibilityState={{ selected: p === period }}
            className={cn('h-9 min-w-14 items-center justify-center rounded-full px-3', p === period && 'bg-card')}>
            <Text variant="callout" className={cn('font-medium', p !== period && 'text-muted-foreground')}>
              {p}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
