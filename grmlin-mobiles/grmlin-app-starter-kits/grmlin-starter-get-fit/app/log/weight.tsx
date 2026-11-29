import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { TextInput, View } from 'react-native';

import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { dayKey, formatWeight, latestWeight, parseWeight, shortDate, weighInMessage } from '@/lib/fit/logic';
import { cheer } from '@/lib/fit/motivation';
import { logWeight, useFit } from '@/lib/fit/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export default function LogWeight() {
  const { weights, unit } = useFit();
  const { colors } = useColorScheme();
  const today = dayKey();
  const last = latestWeight(weights);
  const [text, setText] = React.useState('');
  const [said, setSaid] = React.useState<string | null>(null);
  const w10 = parseWeight(text, unit);
  const jump = w10 && last ? Math.abs(w10 - last.w10) > 50 : false; // over 5 kg from the last: a typo?

  // After saving: a kind word, whichever way it went, then close.
  if (said)
    return (
      <Sheet title="Saved" description={said}>
        <Button
          size="lg"
          onPress={() => {
            router.back();
            cheer('win', 500);
          }}>
          <Text>Done</Text>
        </Button>
      </Sheet>
    );

  return (
    <Sheet
      title={last?.day === today ? 'Weigh in again' : 'Weigh in'}
      description={last ? `Last: ${formatWeight(last.w10, unit)}, ${last.day === today ? 'today' : shortDate(last.day)}. Same time of day each time is best: first thing in the morning.` : 'Same time of day each time is best: first thing in the morning.'}>
      <View className="flex-row items-baseline justify-center gap-group">
        <TextInput
          value={text}
          onChangeText={setText}
          keyboardType="decimal-pad"
          autoFocus
          placeholder={last ? formatWeight(last.w10, unit, { suffix: false }) : '0.0'}
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel={`Weight in ${unit}`}
          className="min-w-32 text-center text-foreground"
          style={{ fontFamily: FONTS.display, fontSize: 52 }}
        />
        <Text variant="heading" className="text-muted-foreground">
          {unit}
        </Text>
      </View>
      {jump ? (
        <Text variant="callout" className="text-center text-warning">
          That&apos;s a big change from last time. Check the number before saving.
        </Text>
      ) : null}
      <Button
        size="lg"
        disabled={!w10}
        onPress={() => {
          if (!w10) return;
          const prev = logWeight(today, w10);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setSaid(weighInMessage(prev, w10, unit));
        }}>
        <Text>Save weigh-in</Text>
      </Button>
    </Sheet>
  );
}
