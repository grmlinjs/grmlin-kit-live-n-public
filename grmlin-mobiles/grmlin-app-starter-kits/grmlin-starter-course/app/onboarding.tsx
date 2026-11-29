import * as Haptics from 'expo-haptics';
import { ArrowLeftIcon, AwardIcon, BriefcaseIcon, CheckIcon, LightbulbIcon, PaletteIcon, TrendingUpIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { INTERESTS, type CategoryId } from '@/lib/learn/data';
import { finishOnboarding, skipOnboarding } from '@/lib/learn/store';
import { usernameProblem } from '@/lib/learn/username';
import { cn } from '@/lib/utils';

// Which course categories each interest points to (for "Tailored for you").
const TO_CATEGORY: Record<(typeof INTERESTS)[number], CategoryId> = {
  Photography: 'photo', Video: 'photo', Design: 'design', Illustration: 'design', Code: 'code', Data: 'code',
  Writing: 'writing', Marketing: 'writing', Business: 'writing', Languages: 'writing', Cooking: 'cooking', Music: 'music',
};
const GOALS: { title: string; icon: LucideIcon }[] = [
  { title: 'Grow my career', icon: TrendingUpIcon },
  { title: 'Learn a new skill', icon: LightbulbIcon },
  { title: 'Earn certificates', icon: AwardIcon },
  { title: 'Start a business', icon: BriefcaseIcon },
  { title: 'Creative projects', icon: PaletteIcon },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = React.useState(0);
  const [username, setUsername] = React.useState('');
  const [interests, setInterests] = React.useState<string[]>([]);
  const [goals, setGoals] = React.useState<string[]>([]);
  const problem = usernameProblem(username);
  const ready = step === 0 ? !problem : step === 1 ? interests.length >= 3 : goals.length > 0;
  const toggle = (xs: string[], x: string) => (xs.includes(x) ? xs.filter((v) => v !== x) : [...xs, x]);

  function next() {
    if (!ready) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (step < 2) return setStep(step + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    finishOnboarding({
      username: `@${username.replace(/^@/, '').toLowerCase()}`,
      interests: [...new Set(interests.map((i) => TO_CATEGORY[i as keyof typeof TO_CATEGORY]))],
    });
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 12) }}>
      <View className="h-11 flex-row items-center gap-item px-screen">
        <Pressable onPress={() => setStep(Math.max(0, step - 1))} disabled={step === 0} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" className={cn('size-11 items-center justify-center rounded-full active:bg-muted', step === 0 && 'opacity-0')}>
          <Icon as={ArrowLeftIcon} size={22} className="text-foreground" />
        </Pressable>
        <View className="flex-1 flex-row gap-1.5">
          {[0, 1, 2].map((i) => (
            <View key={i} className={cn('h-1 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-muted')} />
          ))}
        </View>
        <Pressable onPress={skipOnboarding} hitSlop={8} accessibilityRole="button">
          <Text variant="callout" className="font-medium text-muted-foreground">
            Skip
          </Text>
        </Pressable>
      </View>

      <Animated.View key={step} entering={FadeInRight.duration(300)} className="flex-1">
        <ScrollView contentContainerClassName="gap-section px-screen pt-section" keyboardShouldPersistTaps="handled">
          {step === 0 ? (
            <>
              <View className="gap-group">
                <Text variant="title">Pick a username</Text>
                <Text className="text-muted-foreground">It shows on your profile and reviews.</Text>
              </View>
              <View className="gap-group">
                <Input value={username} onChangeText={setUsername} placeholder="@yourname" autoCapitalize="none" autoCorrect={false} autoFocus accessibilityLabel="Username" className={username && problem ? 'border-destructive' : undefined} />
                <Text variant="callout" className={username && problem ? 'text-destructive' : 'text-muted-foreground'}>
                  {username && problem ? problem : '3 to 20 letters, numbers, dots or underscores.'}
                </Text>
              </View>
            </>
          ) : step === 1 ? (
            <>
              <View className="gap-group">
                <Text variant="title">What do you want to learn?</Text>
                <Text className="text-muted-foreground">Pick at least 3. {interests.length ? `${interests.length} picked.` : ''}</Text>
              </View>
              <View className="flex-row flex-wrap gap-group">
                {INTERESTS.map((x) => {
                  const on = interests.includes(x);
                  return (
                    <Pressable key={x} onPress={() => { Haptics.selectionAsync(); setInterests(toggle(interests, x)); }} accessibilityRole="checkbox" accessibilityState={{ checked: on }} className={cn('h-11 flex-row items-center gap-1.5 rounded-full px-4', on ? 'bg-foreground' : 'border border-border bg-card active:bg-muted')}>
                      {on ? <Icon as={CheckIcon} size={15} className="text-background" /> : null}
                      <Text variant="callout" className={cn('font-medium', on && 'text-background')}>
                        {x}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : (
            <>
              <View className="gap-group">
                <Text variant="title">What are your goals?</Text>
                <Text className="text-muted-foreground">Choose all that fit.</Text>
              </View>
              <View className="gap-group">
                {GOALS.map((g) => {
                  const on = goals.includes(g.title);
                  return (
                    <Pressable key={g.title} onPress={() => { Haptics.selectionAsync(); setGoals(toggle(goals, g.title)); }} accessibilityRole="checkbox" accessibilityState={{ checked: on }} className={cn('min-h-16 flex-row items-center gap-item rounded-card border p-item', on ? 'border-primary bg-primary/10' : 'border-border bg-card active:bg-muted')}>
                      <View className={cn('size-11 items-center justify-center rounded-full', on ? 'bg-primary' : 'bg-muted')}>
                        <Icon as={g.icon} size={20} className={on ? 'text-primary-foreground' : 'text-foreground'} />
                      </View>
                      <Text className="flex-1 font-medium">{g.title}</Text>
                      {on ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </ScrollView>
      </Animated.View>
      <View className="px-screen pt-group">
        <Button size="lg" onPress={next} disabled={!ready}>
          <Text>{step < 2 ? 'Continue' : 'Start learning'}</Text>
        </Button>
      </View>
    </View>
  );
}
