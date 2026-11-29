import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { HABIT_ICON } from '@/components/fit/habit-row';
import { Stepper } from '@/components/fit/stepper';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Chips } from '@/components/app/chips';
import { addHabit, updateHabit, useFit } from '@/lib/fit/store';
import { HABIT_ICONS, type Habit, type HabitIcon } from '@/lib/fit/types';
import { cn } from '@/lib/utils';

const IDEAS = ['Drink water', 'Walk 30 minutes', 'Eat five veg', 'Stretch 10 minutes', 'In bed by 11', 'No sugary drinks'];
const KINDS = [
  { value: 'check', label: 'Done or not' },
  { value: 'count', label: 'Count it' },
] as const;

// New habit, or edit one (?id=).
export default function HabitForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { habits } = useFit();
  const editing = habits.find((h) => h.id === id);
  const [name, setName] = React.useState(editing?.name ?? '');
  const [icon, setIcon] = React.useState<HabitIcon>(editing?.icon ?? 'heart');
  const [kind, setKind] = React.useState<Habit['kind']>(editing?.kind ?? 'check');
  const [target, setTarget] = React.useState(editing?.kind === 'count' ? editing.target : 8);
  const [unit, setUnit] = React.useState(editing?.unit ?? 'glasses');
  const ok = name.trim().length > 0;

  const save = () => {
    const h = { name: name.trim(), icon, kind, target: kind === 'count' ? target : 1, unit: kind === 'count' ? unit.trim() || undefined : undefined };
    if (editing) updateHabit({ ...editing, ...h });
    else addHabit(h);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <Screen
      footer={
        <BottomBar>
          <Button size="lg" disabled={!ok} onPress={save}>
            <Text>{editing ? 'Save' : 'Add habit'}</Text>
          </Button>
        </BottomBar>
      }>
      <Stack.Screen options={{ title: editing ? 'Edit habit' : 'New habit' }} />

      <View className="gap-group">
        <Label nativeID="habit-name">Habit</Label>
        <Input aria-labelledby="habit-name" value={name} onChangeText={setName} placeholder="Drink water" autoFocus={!editing} />
        {!editing ? (
          <View className="flex-row flex-wrap gap-group pt-group">
            {IDEAS.map((i) => (
              <Pressable key={i} onPress={() => setName(i)} accessibilityRole="button" className="h-9 justify-center rounded-full bg-muted px-3 active:opacity-70">
                <Text variant="callout">{i}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <View className="gap-item">
        <Text variant="subheading">Icon</Text>
        <View className="flex-row flex-wrap gap-group">
          {HABIT_ICONS.map((k) => (
            <Pressable
              key={k}
              onPress={() => {
                Haptics.selectionAsync();
                setIcon(k);
              }}
              accessibilityRole="button"
              accessibilityLabel={k}
              accessibilityState={{ selected: icon === k }}
              className={cn('size-12 items-center justify-center rounded-full', icon === k ? 'bg-primary' : 'bg-muted')}>
              <Icon as={HABIT_ICON[k]} size={22} className={icon === k ? 'text-primary-foreground' : 'text-muted-foreground'} />
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-item">
        <Text variant="subheading">How do you track it?</Text>
        <Chips options={KINDS} value={kind} onChange={setKind} />
        {kind === 'count' ? (
          <View className="flex-row items-end gap-item">
            <View className="gap-group">
              <Label>A day</Label>
              <Stepper value={target} onChange={setTarget} min={2} max={20} label="target" />
            </View>
            <View className="flex-1 gap-group">
              <Label nativeID="habit-unit">Of what</Label>
              <Input aria-labelledby="habit-unit" value={unit} onChangeText={setUnit} placeholder="glasses" />
            </View>
          </View>
        ) : (
          <Text variant="callout" className="text-muted-foreground">
            Tick it once a day when it&apos;s done.
          </Text>
        )}
      </View>
    </Screen>
  );
}
