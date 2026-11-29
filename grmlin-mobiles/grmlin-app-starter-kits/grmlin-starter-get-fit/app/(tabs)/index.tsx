import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { FlameIcon, FootprintsIcon, HandHeartIcon, HeartIcon, ScaleIcon, SparklesIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { HeaderIcon, Panel, SectionHeader, TabHeader } from '@/components/app/bits';
import { Bar, Ring } from '@/components/fit/charts';
import { HabitRow } from '@/components/fit/habit-row';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import {
  dayKey,
  dayScore,
  foodOn,
  formatChange,
  formatSteps,
  formatWeight,
  goalProgress,
  greeting,
  latestWeight,
  niceDate,
  shortDate,
  showUpStreak,
  totals,
  wordsOfTheDay,
} from '@/lib/fit/logic';
import { allWords, loggedDays, toggleSaved, useFit } from '@/lib/fit/store';
import { useProfile } from '@/lib/sample/profile';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

export default function Today() {
  const fit = useFit();
  const { colors } = useColorScheme();
  const profile = useProfile();
  const today = dayKey();
  const first = profile.name.split(' ')[0];

  const words = wordsOfTheDay(allWords(fit), today);
  const kept = words ? fit.saved.includes(words.id) : false;
  const streak = showUpStreak(loggedDays(fit), today);
  const steps = fit.steps[today] ?? 0;
  const eaten = totals(foodOn(fit.food, today));
  const score = dayScore(fit.habits, fit.habitLog, today);
  const last = latestWeight(fit.weights);
  const goal = goalProgress(fit.goal, fit.weights);
  const kcalLeft = fit.targets.kcal - eaten.kcal;

  return (
    <View className="flex-1 bg-background">
      <TabHeader
        left={
          <Text variant="callout" className="text-muted-foreground">
            {niceDate(today)}
          </Text>
        }
        right={<HeaderIcon icon={HandHeartIcon} label="Having a hard day?" href="/hard-day" />}
        title={`${greeting(new Date().getHours())}, ${first}`}
      />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {/* Her words for today. */}
        {words ? (
          <View className="gap-item rounded-card bg-primary/15 p-item">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-group">
                <Icon as={SparklesIcon} size={16} className="text-brand-text" />
                <Text variant="caption" className="font-medium text-brand-text">
                  MY WORDS FOR TODAY
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync();
                  toggleSaved(words.id);
                }}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={kept ? 'Kept in My words. Tap to remove.' : 'Keep in My words'}>
                <Icon as={HeartIcon} size={20} className={kept ? 'text-destructive' : 'text-brand-text'} fill={kept ? colors.destructive : 'none'} />
              </Pressable>
            </View>
            <Text variant="title">{words.text}</Text>
          </View>
        ) : null}

        {/* Showing up: the streak that counts on hard days. */}
        <View className="flex-row items-center gap-item">
          <View className={cn('size-12 items-center justify-center rounded-full', streak ? 'bg-warning/15' : 'bg-muted')}>
            <Icon as={FlameIcon} size={24} className={streak ? 'text-warning' : 'text-muted-foreground'} />
          </View>
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="subheading">{streak ? `${streak} ${streak === 1 ? 'day' : 'days'} showing up` : 'Start your streak today'}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {streak ? 'Log anything today to keep it going.' : 'Log one thing. That counts.'}
            </Text>
          </View>
        </View>

        {/* Steps and food at a glance. */}
        <View className="flex-row gap-item">
          <Link href="/log/steps" asChild>
            <Pressable className="flex-1 items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:opacity-80" accessibilityRole="button" accessibilityLabel={`Steps, ${formatSteps(steps)} of ${formatSteps(fit.targets.steps)}. Add steps.`}>
              <Ring value={(steps / fit.targets.steps) * 100} size={104} tone="info">
                <Icon as={FootprintsIcon} size={18} className="text-info" />
                <Text className="font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatSteps(steps)}
                </Text>
              </Ring>
              <View className="items-center">
                <Text variant="callout" className="font-medium">
                  Steps
                </Text>
                <Text variant="caption" className="text-muted-foreground">
                  of {formatSteps(fit.targets.steps)}
                </Text>
              </View>
            </Pressable>
          </Link>
          <Pressable
            onPress={() => router.navigate('/food')}
            className="flex-1 items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel={`Calories, ${eaten.kcal} of ${fit.targets.kcal}. Open Food.`}>
            <Ring value={(eaten.kcal / fit.targets.kcal) * 100} size={104} tone={kcalLeft < 0 ? 'warning' : 'primary'}>
              <Text className="font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
                {Math.abs(kcalLeft).toLocaleString('en-GB')}
              </Text>
              <Text variant="micro" className="text-muted-foreground">
                {kcalLeft < 0 ? 'OVER' : 'LEFT'}
              </Text>
            </Ring>
            <View className="items-center">
              <Text variant="callout" className="font-medium">
                Calories
              </Text>
              <Text variant="caption" className="text-muted-foreground">
                {eaten.kcal.toLocaleString('en-GB')} of {fit.targets.kcal.toLocaleString('en-GB')}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Today's habits: the daily tracker. */}
        <View className="gap-item">
          <View className="gap-line">
            <SectionHeader title="Today's habits" href="/habits" action="All habits" />
            <Text variant="callout" className="text-muted-foreground">
              {score.all ? 'All done. What a day.' : `${score.done} of ${score.total} done`}
            </Text>
          </View>
          <Panel>
            {fit.habits.slice(0, 4).map((h, i) => (
              <HabitRow key={h.id} habit={h} day={today} today={today} first={i === 0} />
            ))}
          </Panel>
        </View>

        {/* Weight against her goal. */}
        <View className="gap-item">
          <SectionHeader title="My goal" href="/progress" action="Progress" />
          <Panel className="gap-item py-item">
            <View className="flex-row items-center gap-item">
              <View className="size-11 items-center justify-center rounded-full bg-muted">
                <Icon as={ScaleIcon} size={20} className="text-muted-foreground" />
              </View>
              <View className="min-w-0 flex-1 gap-line">
                <Text variant="subheading" style={{ fontVariant: ['tabular-nums'] }}>
                  {last ? formatWeight(last.w10, fit.unit) : 'No weigh-in yet'}
                </Text>
                <Text variant="callout" className="text-muted-foreground">
                  {last ? (last.day === today ? 'Weighed in today' : `Last weighed ${shortDate(last.day)}`) : 'Weigh in to start your line'}
                </Text>
              </View>
              <Link href="/log/weight" asChild>
                <Button size="sm" variant={last?.day === today ? 'secondary' : 'default'}>
                  <Text>Weigh in</Text>
                </Button>
              </Link>
            </View>
            <View className="gap-group">
              <Bar value={goal.percent} target={100} />
              <View className="flex-row justify-between">
                <Text variant="callout" className="font-medium text-brand-text">
                  {goal.lost > 0 ? `${formatChange(goal.lost, fit.unit)} lost` : 'Just starting'}
                </Text>
                <Text variant="callout" className="text-muted-foreground">
                  {goal.reached ? 'Goal reached' : `${formatChange(goal.left, fit.unit)} to go`}
                </Text>
              </View>
            </View>
          </Panel>
        </View>

        {/* For the days it's hard. */}
        <Link href="/hard-day" asChild>
          <Pressable className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted" accessibilityRole="button">
            <Icon as={HandHeartIcon} size={24} className="text-brand-text" />
            <View className="min-w-0 flex-1 gap-line">
              <Text className="font-medium">Having a hard day?</Text>
              <Text variant="callout" className="text-muted-foreground">
                It happens. Here&apos;s how to get through it.
              </Text>
            </View>
          </Pressable>
        </Link>
      </ScrollView>
    </View>
  );
}
