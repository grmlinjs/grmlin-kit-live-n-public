import * as Haptics from 'expo-haptics';
import { Link } from 'expo-router';
import { PlusIcon } from 'lucide-react-native';
import * as React from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { HeaderIcon, Panel, TabHeader } from '@/components/app/bits';
import { MacroBar, Ring } from '@/components/fit/charts';
import { WeekStrip } from '@/components/fit/week-strip';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { dayKey, foodOn, mealOf, niceDate, totals } from '@/lib/fit/logic';
import { removeFood, useFit } from '@/lib/fit/store';
import { MEALS, type FoodEntry } from '@/lib/fit/types';

export default function Food() {
  const { food, targets } = useFit();
  const today = dayKey();
  const [day, setDay] = React.useState(today);
  const t = totals(foodOn(food, day));
  const left = targets.kcal - t.kcal;

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Food" right={<HeaderIcon icon={PlusIcon} label="Add food" href={{ pathname: '/log/food', params: { day } }} />} />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <WeekStrip today={today} value={day} onChange={setDay} fill={(d) => (totals(foodOn(food, d)).kcal / targets.kcal) * 100} />

        {/* The day against her targets. */}
        <Panel className="gap-section py-item">
          <View className="flex-row items-center gap-item">
            <Ring value={(t.kcal / targets.kcal) * 100} size={96} tone={left < 0 ? 'warning' : 'primary'}>
              <Text className="font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
                {t.kcal.toLocaleString('en-GB')}
              </Text>
              <Text variant="micro" className="text-muted-foreground">
                KCAL
              </Text>
            </Ring>
            <View className="min-w-0 flex-1 gap-line">
              <Text variant="caption" className="text-muted-foreground">
                {day === today ? 'TODAY' : niceDate(day).toUpperCase()}
              </Text>
              <Text variant="heading" style={{ fontVariant: ['tabular-nums'] }}>
                {left >= 0 ? `${left.toLocaleString('en-GB')} left` : `${(-left).toLocaleString('en-GB')} over`}
              </Text>
              <Text variant="callout" className="text-muted-foreground">
                Target {targets.kcal.toLocaleString('en-GB')} kcal
              </Text>
            </View>
          </View>
          <View className="flex-row gap-item">
            <MacroBar label="Protein" value={t.protein} target={targets.protein} />
            <MacroBar label="Carbs" value={t.carbs} target={targets.carbs} />
            <MacroBar label="Fat" value={t.fat} target={targets.fat} />
          </View>
        </Panel>

        <Text variant="callout" className="-mt-item text-muted-foreground">
          Protein keeps you full for longer. Try to have some with every meal.
        </Text>

        {MEALS.map((m) => {
          const items = mealOf(food, day, m.value);
          const kcal = totals(items).kcal;
          return (
            <View key={m.value} className="gap-group">
              <View className="flex-row items-center justify-between">
                <Text variant="subheading">{m.label}</Text>
                <View className="flex-row items-center gap-item">
                  {kcal ? (
                    <Text variant="callout" className="text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                      {kcal} kcal
                    </Text>
                  ) : null}
                  <Link href={{ pathname: '/log/food', params: { day, meal: m.value } }} asChild>
                    <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel={`Add to ${m.label}`} className="size-9 items-center justify-center rounded-full bg-muted active:opacity-70">
                      <Icon as={PlusIcon} size={18} className="text-foreground" />
                    </Pressable>
                  </Link>
                </View>
              </View>
              {items.length ? (
                <Panel>
                  {items.map((f, i) => (
                    <FoodRow key={f.id} food={f} first={i === 0} />
                  ))}
                </Panel>
              ) : (
                <Text variant="callout" className="text-muted-foreground">
                  Nothing yet.
                </Text>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function FoodRow({ food, first }: { food: FoodEntry; first?: boolean }) {
  return (
    <Pressable
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(food.name, 'Take this off the day?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => removeFood(food.id) },
        ]);
      }}
      accessibilityHint="Press and hold to remove"
      className={`min-h-14 flex-row items-center gap-item py-3 active:opacity-70 ${first ? '' : 'border-t border-hairline border-border'}`}>
      <View className="min-w-0 flex-1 gap-line">
        <Text numberOfLines={1}>{food.name}</Text>
        <Text variant="caption" className="text-muted-foreground">
          Protein {food.protein}g · Carbs {food.carbs}g · Fat {food.fat}g
        </Text>
      </View>
      <Text variant="callout" className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
        {food.kcal}
      </Text>
    </Pressable>
  );
}
