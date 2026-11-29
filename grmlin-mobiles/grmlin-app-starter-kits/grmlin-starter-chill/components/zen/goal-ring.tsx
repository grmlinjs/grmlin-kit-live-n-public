import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { useColorScheme } from '@/lib/useColorScheme';

/** Today's minutes against the daily goal, as a ring. */
export function GoalRing({ done, goal, size = 88 }: { done: number; goal: number; size?: number }) {
  const { colors } = useColorScheme();
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(done / goal, 1);
  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`${done} of ${goal} minutes today`}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.muted} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.primary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
        />
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text variant="subheading" style={{ fontVariant: ['tabular-nums'] }}>
          {done}
        </Text>
        <Text variant="micro" className="text-muted-foreground">
          OF {goal} MIN
        </Text>
      </View>
    </View>
  );
}
