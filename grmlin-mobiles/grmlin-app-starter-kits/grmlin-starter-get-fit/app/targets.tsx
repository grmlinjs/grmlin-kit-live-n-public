import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { kcalFromMacros, macroSplit } from '@/lib/fit/logic';
import { setTargets, useFit } from '@/lib/fit/store';
import type { Targets } from '@/lib/fit/types';

const FIELDS: { key: keyof Targets; label: string; max: number }[] = [
  { key: 'kcal', label: 'Calories (kcal)', max: 5000 },
  { key: 'protein', label: 'Protein (g)', max: 400 },
  { key: 'carbs', label: 'Carbs (g)', max: 600 },
  { key: 'fat', label: 'Fat (g)', max: 300 },
  { key: 'steps', label: 'Steps', max: 50000 },
];

export default function TargetsScreen() {
  const { targets } = useFit();
  const [v, setV] = React.useState<Record<keyof Targets, string>>(
    Object.fromEntries(FIELDS.map((f) => [f.key, String(targets[f.key])])) as Record<keyof Targets, string>
  );
  const n = Object.fromEntries(FIELDS.map((f) => [f.key, Number(v[f.key]) || 0])) as Targets;
  const ok = FIELDS.every((f) => n[f.key] > 0 && n[f.key] <= f.max);
  const fromMacros = kcalFromMacros(n);
  const split = macroSplit(n);

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            disabled={!ok}
            onPress={() => {
              setTargets(n);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            }}>
            <Text>Save</Text>
          </Button>
        </BottomBar>
      }>
      <Text className="text-muted-foreground">
        Rough is fine. Ask your doctor or a dietitian for numbers that suit you.
      </Text>
      <View className="flex-row flex-wrap justify-between gap-y-item">
        {FIELDS.map((f) => (
          <View key={f.key} className="w-[48%] gap-group">
            <Label nativeID={`t-${f.key}`}>{f.label}</Label>
            <Input aria-labelledby={`t-${f.key}`} value={v[f.key]} onChangeText={(s) => setV((p) => ({ ...p, [f.key]: s.replace(/\D/g, '').slice(0, 5) }))} keyboardType="number-pad" />
          </View>
        ))}
      </View>
      <Panel className="gap-group py-item">
        <Text variant="callout" className="font-medium">
          Your macros add up to {fromMacros.toLocaleString('en-GB')} kcal
        </Text>
        <Text variant="callout" className="text-muted-foreground">
          Protein {split.protein}% · Carbs {split.carbs}% · Fat {split.fat}%
          {Math.abs(fromMacros - n.kcal) > 150 ? `. That's ${fromMacros > n.kcal ? 'more' : 'less'} than your calorie target.` : '.'}
        </Text>
      </Panel>
    </Screen>
  );
}
