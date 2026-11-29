import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, PlusIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { dayKey, kcalFromMacros, mealForHour } from '@/lib/fit/logic';
import { cheer } from '@/lib/fit/motivation';
import { COMMON_FOODS } from '@/lib/fit/sample';
import { addFood, useFit } from '@/lib/fit/store';
import { MEALS, type Meal } from '@/lib/fit/types';
import { cn } from '@/lib/utils';

type Fields = { name: string; kcal: string; protein: string; carbs: string; fat: string };
const EMPTY: Fields = { name: '', kcal: '', protein: '', carbs: '', fat: '' };

// Food, kept simple: calories and the three macros, no barcode or database.
// Tap a usual food to add it, or put in your own.
export default function LogFood() {
  const params = useLocalSearchParams<{ day?: string; meal?: Meal }>();
  const { food } = useFit();
  const day = params.day ?? dayKey();
  const [meal, setMeal] = React.useState<Meal>(params.meal ?? mealForHour(new Date().getHours()));
  const [added, setAdded] = React.useState<string[]>([]);
  const [v, setV] = React.useState<Fields>(EMPTY);

  // Her own recent foods first, then the usual list, no repeats.
  const usual = React.useMemo(() => {
    const seen = new Set<string>();
    const mine = [...food].reverse().map(({ name, kcal, protein, carbs, fat }) => ({ name, kcal, protein, carbs, fat }));
    return [...mine, ...COMMON_FOODS].filter((f) => (seen.has(f.name) ? false : (seen.add(f.name), true))).slice(0, 12);
  }, [food]);

  const num = (s: string) => Number(s) || 0;
  const macros = { protein: num(v.protein), carbs: num(v.carbs), fat: num(v.fat) };
  const kcal = v.kcal ? num(v.kcal) : kcalFromMacros(macros);
  const ok = v.name.trim().length > 0 && kcal > 0;

  const add = (f: (typeof usual)[number]) => {
    addFood({ ...f, day, meal });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAdded((a) => [...a, f.name]);
  };

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            onPress={() => {
              router.back();
              if (added.length) cheer('win', 500);
            }}>
            <Text>{added.length ? `Done · ${added.length} added` : 'Done'}</Text>
          </Button>
        </BottomBar>
      }>
      <Chips options={MEALS} value={meal} onChange={setMeal} />

      <View className="gap-item">
        <Text variant="heading">Your usual foods</Text>
        <Panel>
          {usual.map((f, i) => {
            const on = added.includes(f.name);
            return (
              <Pressable
                key={f.name}
                onPress={() => add(f)}
                accessibilityRole="button"
                accessibilityLabel={`Add ${f.name}, ${f.kcal} calories`}
                className={cn('min-h-14 flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
                <View className="min-w-0 flex-1 gap-line">
                  <Text numberOfLines={1}>{f.name}</Text>
                  <Text variant="caption" className="text-muted-foreground">
                    {f.kcal} kcal · Protein {f.protein}g · Carbs {f.carbs}g · Fat {f.fat}g
                  </Text>
                </View>
                <View className={cn('size-9 items-center justify-center rounded-full', on ? 'bg-primary' : 'bg-muted')}>
                  <Icon as={on ? CheckIcon : PlusIcon} size={18} className={on ? 'text-primary-foreground' : 'text-foreground'} />
                </View>
              </Pressable>
            );
          })}
        </Panel>
      </View>

      <View className="gap-item">
        <View className="gap-line">
          <Text variant="heading">Something else</Text>
          <Text variant="callout" className="text-muted-foreground">
            Leave calories empty and they&apos;re worked out from the macros.
          </Text>
        </View>
        <View className="gap-group">
          <Label nativeID="food-name">What did you have?</Label>
          <Input aria-labelledby="food-name" value={v.name} onChangeText={(name) => setV((p) => ({ ...p, name }))} placeholder="Chicken and veg" returnKeyType="next" />
        </View>
        <View className="flex-row flex-wrap justify-between gap-y-item">
          {(
            [
              ['kcal', 'Calories', v.kcal || (kcal ? `${kcal}` : '')],
              ['protein', 'Protein (g)', ''],
              ['carbs', 'Carbs (g)', ''],
              ['fat', 'Fat (g)', ''],
            ] as const
          ).map(([key, label, hint]) => (
            <View key={key} className="w-[48%] gap-group">
              <Label nativeID={`food-${key}`}>{label}</Label>
              <Input
                aria-labelledby={`food-${key}`}
                value={v[key]}
                onChangeText={(s) => setV((p) => ({ ...p, [key]: s.replace(/\D/g, '').slice(0, 4) }))}
                keyboardType="number-pad"
                placeholder={key === 'kcal' && hint ? hint : '0'}
              />
            </View>
          ))}
        </View>
        <Button
          variant="secondary"
          disabled={!ok}
          onPress={() => {
            add({ name: v.name.trim(), kcal, ...macros });
            setV(EMPTY);
          }}>
          <Text>Add to {MEALS.find((m) => m.value === meal)!.label.toLowerCase()}</Text>
        </Button>
      </View>
    </Screen>
  );
}
