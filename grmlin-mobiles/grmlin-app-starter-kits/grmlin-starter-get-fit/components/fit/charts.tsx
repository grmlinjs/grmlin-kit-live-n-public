import * as React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { formatWeight } from '@/lib/fit/logic';
import type { Unit, WeighIn } from '@/lib/fit/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

/** A ring that fills to `value` of 100, with anything in the middle. */
export function Ring({
  value,
  size = 120,
  stroke = 10,
  tone = 'primary',
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: 'primary' | 'info' | 'warning';
  children?: React.ReactNode;
}) {
  const { colors } = useColorScheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = tone === 'info' ? colors.info : tone === 'warning' ? colors.warning : colors.primary;
  const v = Math.max(0, Math.min(100, value));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.muted} strokeWidth={stroke} fill="none" />
        {v > 0 ? (
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - v / 100)} strokeLinecap="round" />
        ) : null}
      </Svg>
      <View className="absolute inset-0 items-center justify-center">{children}</View>
    </View>
  );
}

/** A thin bar: how far along. Goes amber when well over. */
export function Bar({ value, target, className }: { value: number; target: number; className?: string }) {
  const pct = target ? Math.min(100, (value / target) * 100) : 0;
  const over = target > 0 && value > target * 1.1;
  return (
    <View className={cn('h-2 overflow-hidden rounded-full bg-muted', className)}>
      <View className={cn('h-full rounded-full', over ? 'bg-warning' : 'bg-primary')} style={{ width: `${pct}%` }} />
    </View>
  );
}

/** Protein, carbs or fat: grams against the day's target. */
export function MacroBar({ label, value, target }: { label: string; value: number; target: number }) {
  return (
    <View className="flex-1 gap-1.5">
      <Text variant="caption" className="text-muted-foreground">
        {label}
      </Text>
      <Bar value={value} target={target} />
      <Text variant="callout" className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
        <Text variant="caption" className="text-muted-foreground">
          {' '}
          / {target}g
        </Text>
      </Text>
    </View>
  );
}

/** Weight over time, with her goal as a dashed line when it's in view. */
export function WeightChart({ weights, unit, goalW10, height = 180 }: { weights: WeighIn[]; unit: Unit; goalW10?: number; height?: number }) {
  const { colors } = useColorScheme();
  const [width, setWidth] = React.useState(0);
  const pts = [...weights].sort((a, b) => a.day.localeCompare(b.day));
  if (pts.length < 2)
    return (
      <View style={{ height }} className="items-center justify-center rounded-card bg-muted">
        <Text variant="callout" className="text-muted-foreground">
          Weigh in twice to see your line.
        </Text>
      </View>
    );

  const t = (d: string) => new Date(d).getTime();
  const t0 = t(pts[0]!.day);
  const t1 = t(pts.at(-1)!.day);
  const values = pts.map((p) => p.w10);
  const lo = Math.min(...values);
  // Show the goal line only if it's near; otherwise it squashes the line flat.
  const showGoal = goalW10 !== undefined && lo - goalW10 <= 30;
  const min = Math.min(lo, showGoal ? goalW10! : lo) - 6;
  const max = Math.max(...values) + 6;
  const pad = 8;
  const x = (d: string) => pad + ((t(d) - t0) / Math.max(t1 - t0, 1)) * (width - pad * 2);
  const y = (w: number) => pad + (1 - (w - min) / (max - min)) * (height - pad * 2);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.day)},${y(p.w10)}`).join(' ');
  const last = pts.at(-1)!;

  return (
    <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityLabel={`Weight chart, latest ${formatWeight(last.w10, unit)}`}>
      {width ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="wfill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity={0.22} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {showGoal ? <Line x1={pad} x2={width - pad} y1={y(goalW10!)} y2={y(goalW10!)} stroke={colors.brandText} strokeDasharray="6 5" strokeWidth={1.5} /> : null}
          <Path d={`${line} L${x(last.day)},${height} L${x(pts[0]!.day)},${height} Z`} fill="url(#wfill)" />
          <Path d={line} stroke={colors.primary} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
          <Circle cx={x(last.day)} cy={y(last.w10)} r={5} fill={colors.primary} stroke={colors.card} strokeWidth={2} />
        </Svg>
      ) : null}
      {showGoal ? (
        <Text variant="micro" className="absolute right-1 text-brand-text" style={{ top: Math.max(0, y(goalW10!) - 18) }}>
          GOAL {formatWeight(goalW10!, unit, { decimals: unit === 'lb' ? 0 : 1 }).toUpperCase()}
        </Text>
      ) : null}
    </View>
  );
}

/** Bars for a week: steps a day, with the target as a line. Today in full green. */
export function WeekBars({ values, labels, target, height = 120 }: { values: number[]; labels: string[]; target: number; height?: number }) {
  const { colors } = useColorScheme();
  const [width, setWidth] = React.useState(0);
  const top = Math.max(target, ...values) * 1.1 || 1;
  const gap = 10;
  const bw = width ? (width - gap * (values.length - 1)) / values.length : 0;
  const y = (v: number) => height - (v / top) * height;
  return (
    <View className="gap-group">
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width ? (
          <Svg width={width} height={height}>
            {values.map((v, i) => (
              <Rect
                key={i}
                x={i * (bw + gap)}
                y={y(v)}
                width={bw}
                height={Math.max(height - y(v), 3)}
                rx={6}
                fill={v >= target ? colors.primary : colors.muted}
              />
            ))}
            <Line x1={0} x2={width} y1={y(target)} y2={y(target)} stroke={colors.mutedForeground} strokeDasharray="4 5" strokeWidth={1} />
          </Svg>
        ) : null}
      </View>
      <View className="flex-row" style={{ gap }}>
        {labels.map((l, i) => (
          <Text key={i} variant="micro" className={cn('flex-1 text-center text-muted-foreground', i === labels.length - 1 && 'font-semibold text-foreground')}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** A row of seven dots: which days the habit was done. */
export function WeekDots({ done, labels }: { done: boolean[]; labels?: string[] }) {
  return (
    <View className="flex-row justify-between">
      {done.map((d, i) => (
        <View key={i} className="items-center gap-1">
          <View className={cn('size-7 items-center justify-center rounded-full', d ? 'bg-primary' : 'bg-muted')} />
          {labels ? (
            <Text variant="micro" className="text-muted-foreground">
              {labels[i]}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}
