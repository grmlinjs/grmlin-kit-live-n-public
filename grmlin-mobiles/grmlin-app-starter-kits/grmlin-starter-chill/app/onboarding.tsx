import * as Haptics from 'expo-haptics';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, LeafIcon, MoonIcon, TargetIcon, WindIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { CategoryId } from '@/lib/zen/data';
import { finishOnboarding, skipOnboarding } from '@/lib/zen/store';
import { cn } from '@/lib/utils';

type Option<T> = { value: T; title: string; detail: string; icon?: LucideIcon };

const INTERESTS: Option<CategoryId>[] = [
  { value: 'sleep', title: 'Sleep better', detail: 'Unwind and rest deeply', icon: MoonIcon },
  { value: 'anxiety', title: 'Ease anxiety', detail: 'Quiet a restless mind', icon: WindIcon },
  { value: 'focus', title: 'Sharpen focus', detail: 'Clarity when it counts', icon: TargetIcon },
  { value: 'morning', title: 'Feel calmer', detail: 'More peace each day', icon: LeafIcon },
];
const EXPERIENCE: Option<'new' | 'some' | 'regular'>[] = [
  { value: 'new', title: 'New to this', detail: 'Just getting started' },
  { value: 'some', title: 'Some experience', detail: 'I practise now and then' },
  { value: 'regular', title: 'It’s part of my routine', detail: 'I practise most days' },
];
const MINUTES: Option<number>[] = [
  { value: 5, title: '5 minutes', detail: 'A gentle start' },
  { value: 10, title: '10 minutes', detail: 'Build a daily habit' },
  { value: 15, title: '15 minutes', detail: 'Go a little deeper' },
  { value: 20, title: '20 minutes', detail: 'Full immersion' },
];

function Choice<T>({ o, on, onPress }: { o: Option<T>; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      className={cn('min-h-16 flex-row items-center gap-item rounded-card border p-item', on ? 'border-primary bg-primary/10' : 'border-border bg-card active:bg-muted')}>
      {o.icon ? (
        <View className={cn('size-11 items-center justify-center rounded-full', on ? 'bg-primary' : 'bg-muted')}>
          <Icon as={o.icon} size={20} className={on ? 'text-primary-foreground' : 'text-foreground'} />
        </View>
      ) : null}
      <View className="min-w-0 flex-1 gap-line">
        <Text className="font-medium">{o.title}</Text>
        <Text variant="callout" className="text-muted-foreground">
          {o.detail}
        </Text>
      </View>
      {on ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
    </Pressable>
  );
}

// Shown once, after creating an account. The answers pick Today's practice
// and set the daily goal.
export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = React.useState(0);
  const [interests, setInterests] = React.useState<CategoryId[]>([]);
  const [experience, setExperience] = React.useState<'new' | 'some' | 'regular' | null>(null);
  const [minutes, setMinutes] = React.useState<number | null>(null);

  const ready = step === 0 ? interests.length > 0 : step === 1 ? !!experience : !!minutes;
  const pick = () => Haptics.selectionAsync();

  function next() {
    if (!ready) return;
    if (step < 2) return setStep(step + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    finishOnboarding({ interests, experience, dailyGoalMinutes: minutes! });
  }

  const steps = [
    {
      title: 'What brings you here?',
      detail: 'Choose all that fit.',
      body: INTERESTS.map((o) => (
        <Choice key={o.value} o={o} on={interests.includes(o.value)} onPress={() => { pick(); setInterests((x) => (x.includes(o.value) ? x.filter((v) => v !== o.value) : [...x, o.value])); }} />
      )),
    },
    {
      title: 'How experienced are you?',
      detail: 'We’ll pitch the sessions to suit you.',
      body: EXPERIENCE.map((o) => <Choice key={o.value} o={o} on={experience === o.value} onPress={() => { pick(); setExperience(o.value); }} />),
    },
    {
      title: 'Your daily goal',
      detail: 'How long would you like to practise each day? You can change it later.',
      body: MINUTES.map((o) => <Choice key={o.value} o={o} on={minutes === o.value} onPress={() => { pick(); setMinutes(o.value); }} />),
    },
  ];
  const s = steps[step]!;

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 12) }}>
      <View className="h-11 flex-row items-center gap-item px-screen">
        <Pressable onPress={() => setStep(Math.max(0, step - 1))} disabled={step === 0} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back" className={cn('size-11 items-center justify-center rounded-full active:bg-muted', step === 0 && 'opacity-0')}>
          <Icon as={ArrowLeftIcon} size={22} className="text-foreground" />
        </Pressable>
        <View className="flex-1 flex-row gap-1.5">
          {steps.map((_, i) => (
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
        <ScrollView contentContainerClassName="gap-section px-screen pt-section">
          <View className="gap-group">
            <Text variant="title">{s.title}</Text>
            <Text className="text-muted-foreground">{s.detail}</Text>
          </View>
          <View className="gap-group">{s.body}</View>
        </ScrollView>
      </Animated.View>
      <View className="px-screen pt-group">
        <Button size="lg" onPress={next} disabled={!ready}>
          <Text>{step < 2 ? 'Continue' : 'Start practising'}</Text>
          {step < 2 ? <Icon as={ArrowRightIcon} className="text-primary-foreground" /> : null}
        </Button>
      </View>
    </View>
  );
}
