import { PlusIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { HeaderIcon, Panel, TabHeader } from '@/components/app/bits';
import { HabitRow } from '@/components/fit/habit-row';
import { WeekStrip } from '@/components/fit/week-strip';
import { Text } from '@/components/ui/text';
import { bestStreak, consistency, dayKey, dayScore, habitStreak, niceDate } from '@/lib/fit/logic';
import { useFit } from '@/lib/fit/store';

export default function Habits() {
  const { habits, habitLog } = useFit();
  const today = dayKey();
  const [day, setDay] = React.useState(today);
  const score = dayScore(habits, habitLog, day);
  const longest = Math.max(0, ...habits.map((h) => habitStreak(h, habitLog, today)));
  const best = Math.max(0, ...habits.map((h) => bestStreak(h, habitLog)));
  const month = consistency(habits, habitLog, today, 30);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Habits" right={<HeaderIcon icon={PlusIcon} label="New habit" href="/habit/new" />} />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <WeekStrip
          today={today}
          value={day}
          onChange={setDay}
          fill={(d) => {
            const s = dayScore(habits, habitLog, d);
            return s.total ? (s.done / s.total) * 100 : 0;
          }}
        />

        <View className="gap-item">
          <View className="gap-line">
            <Text variant="heading">{day === today ? 'Today' : niceDate(day)}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {score.all ? 'Every habit done.' : `${score.done} of ${score.total} done${day !== today ? '. You can still fill it in.' : ''}`}
            </Text>
          </View>
          {habits.length ? (
            <Panel>
              {habits.map((h, i) => (
                <HabitRow key={h.id} habit={h} day={day} today={today} first={i === 0} />
              ))}
            </Panel>
          ) : (
            <Panel className="items-center gap-group py-section">
              <Text className="font-medium">No habits yet</Text>
              <Text variant="callout" className="text-center text-muted-foreground">
                Start with one small thing you can do every day.
              </Text>
            </Panel>
          )}
        </View>

        <View className="gap-item">
          <Text variant="heading">The last 30 days</Text>
          <View className="flex-row gap-item">
            <Stat value={`${month}%`} label="of habits done" />
            <Stat value={String(longest)} label="days in a row now" />
            <Stat value={String(best)} label="best run" />
          </View>
          <Text variant="callout" className="text-muted-foreground">
            Missed a day? That&apos;s normal. What matters is coming back the next one.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 gap-line rounded-card border border-hairline border-border bg-card p-item">
      <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text variant="caption" className="text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}
