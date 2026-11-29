import { router, Stack, useLocalSearchParams } from 'expo-router';
import { PencilIcon, Trash2Icon } from 'lucide-react-native';
import { Alert, View } from 'react-native';

import { HeaderIcon, Panel } from '@/components/app/bits';
import { HABIT_ICON, HabitRow } from '@/components/fit/habit-row';
import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { addDays, bestStreak, consistency, dayDate, dayKey, habitDone, habitStreak, lastDays } from '@/lib/fit/logic';
import { removeHabit, useFit } from '@/lib/fit/store';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HabitPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, habitLog } = useFit();
  const h = habits.find((x) => x.id === id);
  if (!h) return null;
  const today = dayKey();
  const streak = habitStreak(h, habitLog, today);

  // Five weeks, Monday first, ending this week.
  const mondayOffset = (dayDate(today).getDay() + 6) % 7;
  const end = addDays(today, 6 - mondayOffset);
  const grid = lastDays(end, 35);

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: h.name,
          headerRight: () => <HeaderIcon icon={PencilIcon} label="Edit habit" href={{ pathname: '/habit/new', params: { id: h.id } }} />,
        }}
      />

      <View className="items-center gap-item">
        <View className="size-20 items-center justify-center rounded-full bg-primary/15">
          <Icon as={HABIT_ICON[h.icon]} size={36} className="text-brand-text" />
        </View>
        <View className="items-center gap-line">
          <Text variant="title" className="text-center">
            {streak ? `${streak} ${streak === 1 ? 'day' : 'days'} in a row` : 'A fresh start'}
          </Text>
          <Text variant="callout" className="text-center text-muted-foreground">
            {h.kind === 'count' ? `${h.target} ${h.unit ?? ''} a day`.trim() : 'Every day'} · best run {bestStreak(h, habitLog)} days
          </Text>
        </View>
      </View>

      <Panel>
        <HabitRow habit={h} day={today} today={today} first />
      </Panel>

      <View className="gap-item">
        <Text variant="heading">The last five weeks</Text>
        <Panel className="gap-group py-item">
          <View className="flex-row justify-between">
            {WEEKDAYS.map((d, i) => (
              <Text key={i} variant="micro" className="w-9 text-center text-muted-foreground">
                {d}
              </Text>
            ))}
          </View>
          {[0, 1, 2, 3, 4].map((w) => (
            <View key={w} className="flex-row justify-between">
              {grid.slice(w * 7, w * 7 + 7).map((d) => {
                const future = d > today;
                const done = habitDone(h, habitLog, d);
                return (
                  <View
                    key={d}
                    accessibilityLabel={`${dayDate(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}: ${future ? 'to come' : done ? 'done' : 'not done'}`}
                    className={cn('size-9 items-center justify-center rounded-full', done ? 'bg-primary' : future ? '' : 'bg-muted', d === today && 'border-2 border-foreground')}>
                    <Text variant="caption" className={cn(done ? 'text-primary-foreground' : 'text-muted-foreground', future && 'opacity-40')}>
                      {dayDate(d).getDate()}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}
        </Panel>
        <Text variant="callout" className="text-muted-foreground">
          Done {consistency([h], habitLog, today, 30)}% of the last 30 days.
        </Text>
      </View>

      <ListGroup>
        <ListRow
          icon={Trash2Icon}
          title="Delete habit"
          destructive
          onPress={() =>
            Alert.alert(`Delete "${h.name}"?`, 'Its history goes too.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                  router.back();
                  removeHabit(h.id);
                },
              },
            ])
          }
        />
      </ListGroup>
    </Screen>
  );
}
