import { Link } from 'expo-router';
import { PlusIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { DetailRow, HeaderIcon, Panel, SectionHeader, TabHeader } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { Ring, WeekBars, WeightChart } from '@/components/fit/charts';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import {
  addDays,
  consistency,
  dayKey,
  formatChange,
  formatSteps,
  formatWeight,
  goalProgress,
  lastDays,
  shortDate,
  shortDay,
  stepsToKm,
  weeklyChange,
} from '@/lib/fit/logic';
import { useFit } from '@/lib/fit/store';

const RANGES = [
  { value: '14', label: '2 weeks' },
  { value: '42', label: '6 weeks' },
  { value: 'all', label: 'All' },
] as const;

export default function Progress() {
  const fit = useFit();
  const today = dayKey();
  const [range, setRange] = React.useState<(typeof RANGES)[number]['value']>('42');
  const g = goalProgress(fit.goal, fit.weights);
  const from = range === 'all' ? '' : addDays(today, -Number(range));
  const shown = fit.weights.filter((w) => w.day >= from);
  const week = weeklyChange(fit.weights, today);

  const days = lastDays(today, 7);
  const steps = days.map((d) => fit.steps[d] ?? 0);
  const avg = Math.round(steps.reduce((s, n) => s + n, 0) / 7);
  const hit = steps.filter((n) => n >= fit.targets.steps).length;

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Progress" right={<HeaderIcon icon={PlusIcon} label="Weigh in" href="/log/weight" />} />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {/* How far she's come. */}
        <Panel className="flex-row items-center gap-item py-item">
          <Ring value={g.percent} size={104}>
            <Text variant="heading" style={{ fontVariant: ['tabular-nums'] }}>
              {g.percent}%
            </Text>
            <Text variant="micro" className="text-muted-foreground">
              OF THE WAY
            </Text>
          </Ring>
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
              {g.lost > 0 ? formatChange(g.lost, fit.unit) : '0'}
            </Text>
            <Text variant="callout" className="text-muted-foreground">
              lost since {shortDate(fit.goal.startDay)}
            </Text>
            <Text variant="callout" className="font-medium text-brand-text">
              {g.reached ? 'You reached your goal.' : `${formatChange(g.left, fit.unit)} to ${formatWeight(fit.goal.goalW10, fit.unit)}`}
            </Text>
          </View>
        </Panel>

        {/* The line. */}
        <View className="gap-item">
          <SectionHeader title="Weight" href="/weights" action="All weigh-ins" />
          <Chips options={RANGES} value={range} onChange={setRange} />
          <WeightChart weights={shown} unit={fit.unit} goalW10={fit.goal.goalW10} />
          <Panel>
            <DetailRow first label="Start" value={formatWeight(fit.goal.startW10, fit.unit)} />
            <DetailRow label="Now" value={formatWeight(g.now, fit.unit)} />
            <DetailRow label="Goal" value={formatWeight(fit.goal.goalW10, fit.unit)} />
            <DetailRow
              label="This week"
              value={week === null ? 'Weigh in this week' : week < 0 ? `Down ${formatChange(week, fit.unit)}` : week === 0 ? 'Steady' : `Up ${formatChange(week, fit.unit)}`}
            />
          </Panel>
          <Text variant="callout" className="text-muted-foreground">
            &quot;This week&quot; compares your average with last week&apos;s. One weigh-in moves with water, salt and sleep; the average tells the truth.
          </Text>
          <Link href="/log/weight" asChild>
            <Button variant="secondary">
              <Text>Weigh in</Text>
            </Button>
          </Link>
        </View>

        {/* Steps this week. */}
        <View className="gap-item">
          <SectionHeader title="Steps this week" href="/log/steps" action="Add steps" />
          <Panel className="gap-item py-item">
            <WeekBars values={steps} labels={days.map((d) => (d === today ? 'Today' : shortDay(d)))} target={fit.targets.steps} />
          </Panel>
          <View className="flex-row gap-item">
            <Stat value={formatSteps(avg)} label="a day on average" />
            <Stat value={`${hit} of 7`} label={`days over ${formatSteps(fit.targets.steps)}`} />
            <Stat value={`${stepsToKm(steps.reduce((s, n) => s + n, 0))} km`} label="walked" />
          </View>
        </View>

        <View className="gap-item">
          <SectionHeader title="Habits" href="/habits" action="Open" />
          <Panel>
            <DetailRow first label="Done in the last 7 days" value={`${consistency(fit.habits, fit.habitLog, today, 7)}%`} />
            <DetailRow label="Done in the last 30 days" value={`${consistency(fit.habits, fit.habitLog, today, 30)}%`} />
          </Panel>
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 gap-line rounded-card border border-hairline border-border bg-card p-item">
      <Text variant="subheading" numberOfLines={1} adjustsFontSizeToFit style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text variant="caption" className="text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}
