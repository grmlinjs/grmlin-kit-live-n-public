import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { CheckIcon, FlameIcon, RefreshCwIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { dayKey, formatChange, goalProgress, pickWords, showUpStreak } from '@/lib/fit/logic';
import { allWords, loggedDays, useFit } from '@/lib/fit/store';
import { HARD_DAY_STEPS } from '@/lib/fit/words';
import { cn } from '@/lib/utils';

// For the days she wants to give up. No numbers to hit: her why, how far
// she's come, one kind thing to say to herself, and one small thing to do.
export default function HardDay() {
  const fit = useFit();
  const today = dayKey();
  const [words, setWords] = React.useState(() => pickWords(allWords(fit), 'hard', Math.random()));
  const [done, setDone] = React.useState<number[]>([]);
  const g = goalProgress(fit.goal, fit.weights);
  const streak = showUpStreak(loggedDays(fit), today);

  return (
    <Screen
      footer={
        <BottomBar>
          <Button size="lg" onPress={() => router.back()}>
            <Text>{done.length ? "I've got this" : 'Back to my day'}</Text>
          </Button>
        </BottomBar>
      }>
      <View className="gap-group">
        <Text variant="display">It&apos;s OK.</Text>
        <Text className="text-muted-foreground">Hard days happen to everyone. One of them can&apos;t undo the work you&apos;ve done.</Text>
      </View>

      {words ? (
        <View className="gap-item rounded-card bg-primary/15 p-item">
          <Text variant="title">{words.text}</Text>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              setWords(pickWords(allWords(fit), 'hard', Math.random(), words.id));
            }}
            hitSlop={8}
            accessibilityRole="button"
            className="flex-row items-center gap-group self-start">
            <Icon as={RefreshCwIcon} size={16} className="text-brand-text" />
            <Text variant="callout" className="font-medium text-brand-text">
              Something else
            </Text>
          </Pressable>
        </View>
      ) : null}

      {fit.goal.why ? (
        <View className="gap-group">
          <Text variant="caption" className="font-medium text-muted-foreground">
            WHY I STARTED
          </Text>
          <Text variant="heading">{fit.goal.why}</Text>
        </View>
      ) : null}

      <Panel className="flex-row items-center gap-item py-item">
        <Icon as={FlameIcon} size={24} className="text-warning" />
        <Text className="min-w-0 flex-1">
          {g.lost > 0 ? `You've lost ${formatChange(g.lost, fit.unit)} already` : "You've started, and that's the hardest part"}
          {streak > 1 ? `, and shown up ${streak} days in a row.` : '.'}
        </Text>
      </Panel>

      <View className="gap-item">
        <View className="gap-line">
          <Text variant="heading">Pick one small thing</Text>
          <Text variant="callout" className="text-muted-foreground">
            Just one. That&apos;s a win today.
          </Text>
        </View>
        <Panel>
          {HARD_DAY_STEPS.map((s, i) => {
            const on = done.includes(i);
            return (
              <Pressable
                key={s.title}
                onPress={() => {
                  Haptics.selectionAsync();
                  setDone((d) => (on ? d.filter((x) => x !== i) : [...d, i]));
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                className={cn('min-h-[72px] flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
                <View className="min-w-0 flex-1 gap-line">
                  <Text className="font-medium">{s.title}</Text>
                  <Text variant="callout" className="text-muted-foreground">
                    {s.detail}
                  </Text>
                </View>
                <View className={cn('size-9 items-center justify-center rounded-full border-2', on ? 'border-primary bg-primary' : 'border-border')}>
                  {on ? <Icon as={CheckIcon} size={18} className="text-primary-foreground" /> : null}
                </View>
              </Pressable>
            );
          })}
        </Panel>
      </View>
    </Screen>
  );
}
