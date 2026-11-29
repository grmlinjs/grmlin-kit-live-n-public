import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { dayKey, formatSteps } from '@/lib/fit/logic';
import { cheer } from '@/lib/fit/motivation';
import { setSteps, useFit } from '@/lib/fit/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

const QUICK = [1000, 2500, 5000];

// Steps by hand: UI only. A real app reads them from the phone (Apple Health,
// Health Connect, or expo-sensors' Pedometer) and keeps this for corrections.
export default function LogSteps() {
  const { steps, targets } = useFit();
  const { colors } = useColorScheme();
  const today = dayKey();
  const now = steps[today] ?? 0;
  const [text, setText] = React.useState('');
  const add = Number(text.replace(/\D/g, '')) || 0;
  const total = now + add;

  return (
    <Sheet title="Add steps" description={`${formatSteps(now)} so far today. Your target is ${formatSteps(targets.steps)}.`}>
      <View className="items-center gap-item">
        <TextInput
          value={text}
          onChangeText={(s) => setText(s.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          autoFocus
          placeholder="0"
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel="Steps to add"
          className="min-w-32 text-center text-foreground"
          style={{ fontFamily: FONTS.display, fontSize: 52 }}
        />
        <View className="flex-row gap-group">
          {QUICK.map((q) => (
            <Pressable
              key={q}
              onPress={() => {
                Haptics.selectionAsync();
                setText(String(add + q));
              }}
              accessibilityRole="button"
              accessibilityLabel={`Add ${formatSteps(q)}`}
              className="h-10 items-center justify-center rounded-full border border-hairline border-border bg-card px-4 active:bg-muted">
              <Text variant="callout" className="font-medium">
                +{formatSteps(q)}
              </Text>
            </Pressable>
          ))}
        </View>
        {add ? (
          <Text variant="callout" className="text-muted-foreground">
            That makes {formatSteps(total)} today{total >= targets.steps ? '. Target hit!' : '.'}
          </Text>
        ) : null}
      </View>
      <Button
        size="lg"
        disabled={!add}
        onPress={() => {
          setSteps(today, total);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.back();
          cheer('win', 600);
        }}>
        <Text>Add steps</Text>
      </Button>
    </Sheet>
  );
}
