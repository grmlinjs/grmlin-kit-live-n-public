import * as Haptics from 'expo-haptics';
import { Link } from 'expo-router';
import {
  BedDoubleIcon,
  BookOpenIcon,
  CheckIcon,
  DropletsIcon,
  DumbbellIcon,
  EggIcon,
  FootprintsIcon,
  HeartIcon,
  MinusIcon,
  MoonIcon,
  PersonStandingIcon,
  PlusIcon,
  SaladIcon,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { habitStreak, habitValue } from '@/lib/fit/logic';
import { cheer } from '@/lib/fit/motivation';
import { stepHabit, toggleHabit, useFit } from '@/lib/fit/store';
import type { Day, Habit, HabitIcon } from '@/lib/fit/types';
import { cn } from '@/lib/utils';

export const HABIT_ICON: Record<HabitIcon, LucideIcon> = {
  water: DropletsIcon,
  walk: FootprintsIcon,
  protein: EggIcon,
  sleep: BedDoubleIcon,
  stretch: PersonStandingIcon,
  veg: SaladIcon,
  moon: MoonIcon,
  heart: HeartIcon,
  book: BookOpenIcon,
  dumbbell: DumbbellIcon,
};

/**
 * A habit for one day. The name opens its page; the circle ticks it. A count
 * habit (water) gets − and + instead, and ticks itself at the target.
 */
export function HabitRow({ habit, day, first, today }: { habit: Habit; day: Day; first?: boolean; today: Day }) {
  const { habitLog, habits } = useFit();
  const value = habitValue(habitLog, habit.id, day);
  const done = value >= habit.target;
  const streak = habitStreak(habit, habitLog, today);

  // A small cheer when a habit is done, and a bigger one when it was the last.
  const afterDone = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const others = habits.filter((h) => h.id !== habit.id).every((h) => habitValue(habitLog, h.id, day) >= h.target);
    if (others || Math.random() < 0.35) cheer('win', 300);
  };

  return (
    <View className={cn('min-h-[72px] flex-row items-center gap-item py-3', !first && 'border-t border-hairline border-border')}>
      <Link href={{ pathname: '/habit/[id]', params: { id: habit.id } }} asChild>
        <Pressable className="min-w-0 flex-1 flex-row items-center gap-item active:opacity-70" accessibilityRole="button" accessibilityHint="Opens the habit">
          <View className={cn('size-11 items-center justify-center rounded-full', done ? 'bg-primary/15' : 'bg-muted')}>
            <Icon as={HABIT_ICON[habit.icon]} size={20} className={done ? 'text-brand-text' : 'text-muted-foreground'} />
          </View>
          <View className="min-w-0 flex-1 gap-line">
            <Text numberOfLines={1} className="font-medium">
              {habit.name}
            </Text>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {habit.kind === 'count' ? `${value} of ${habit.target} ${habit.unit ?? ''}`.trim() : done ? 'Done' : 'Not yet'}
              {streak > 1 ? ` · ${streak} days in a row` : ''}
            </Text>
          </View>
        </Pressable>
      </Link>

      {habit.kind === 'count' ? (
        <View className="flex-row items-center gap-group">
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              stepHabit(habit, day, -1);
            }}
            disabled={value <= 0}
            hitSlop={6}
            accessibilityLabel={`One less, ${habit.name}`}
            className={cn('size-10 items-center justify-center rounded-full bg-muted active:opacity-70', value <= 0 && 'opacity-40')}>
            <Icon as={MinusIcon} size={18} className="text-foreground" />
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              stepHabit(habit, day, 1);
              if (value + 1 === habit.target) afterDone();
            }}
            hitSlop={6}
            accessibilityLabel={`One more, ${habit.name}`}
            className={cn('size-10 items-center justify-center rounded-full active:opacity-70', done ? 'bg-primary' : 'bg-foreground')}>
            <Icon as={done ? CheckIcon : PlusIcon} size={18} className={done ? 'text-primary-foreground' : 'text-background'} />
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={() => {
            toggleHabit(habit, day);
            if (!done) afterDone();
            else Haptics.selectionAsync();
          }}
          hitSlop={8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          accessibilityLabel={habit.name}
          className={cn('size-10 items-center justify-center rounded-full border-2 active:opacity-70', done ? 'border-primary bg-primary' : 'border-border')}>
          {done ? <Icon as={CheckIcon} size={20} className="text-primary-foreground" /> : null}
        </Pressable>
      )}
    </View>
  );
}
