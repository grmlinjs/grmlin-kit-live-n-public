import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, ChevronDownIcon, PauseIcon, PlayIcon, RotateCcwIcon, RotateCwIcon, SkipForwardIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DriftBackground } from '@/components/learn/drift-background';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { courseById, lessonsOf } from '@/lib/learn/data';
import { lessonAfter } from '@/lib/learn/progress';
import { finishLesson } from '@/lib/learn/store';
import { clock } from '@/lib/learn/time';

// The lesson player. UI only: the time is a timer; give each lesson its video
// (expo-video) and play it here. Reaching the end marks the lesson done.
export default function LessonPlayer() {
  const { course: courseId, lesson: lessonId } = useLocalSearchParams<{ course: string; lesson: string }>();
  const c = courseById(courseId)!;
  const l = lessonsOf(c).find((x) => x.id === lessonId) ?? lessonsOf(c)[0]!;
  const next = lessonAfter(c, l.id);
  const insets = useSafeAreaInsets();
  const [elapsed, setElapsed] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  const [done, setDone] = React.useState(false);
  const [lastTouch, setLastTouch] = React.useState(Date.now());

  React.useEffect(() => {
    if (!playing || done) return;
    const t = setInterval(() => setElapsed((e) => Math.min(e + 1, l.seconds)), 1000);
    return () => clearInterval(t);
  }, [playing, done, l.seconds]);

  React.useEffect(() => {
    if (elapsed < l.seconds || done) return;
    setDone(true);
    setPlaying(false);
    finishLesson(c.id, l.id, l.seconds);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [elapsed, l, c.id, done]);

  const opacity = useSharedValue(1);
  React.useEffect(() => {
    opacity.value = withTiming(1, { duration: 200 });
    if (!playing) return;
    const t = setTimeout(() => (opacity.value = withTiming(0, { duration: 600 })), 6000);
    return () => clearTimeout(t);
  }, [playing, lastTouch, opacity]);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const touch = () => setLastTouch(Date.now());
  const skip = (by: number) => {
    touch();
    setElapsed((e) => Math.max(0, Math.min(l.seconds, e + by)));
  };
  const index = lessonsOf(c).findIndex((x) => x.id === l.id) + 1;

  return (
    <Pressable className="flex-1 bg-black" onPress={touch} accessible={false}>
      <DriftBackground category={c.category} />
      <Animated.View style={[fade, { paddingTop: insets.top + 8 }]} className="flex-row items-center gap-item px-screen">
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close" className="size-11 items-center justify-center rounded-full bg-white/15 active:bg-white/25">
          <Icon as={ChevronDownIcon} size={22} className="text-white" />
        </Pressable>
        <View className="min-w-0 flex-1">
          <Text variant="caption" numberOfLines={1} className="text-white/70">
            {c.title}
          </Text>
          <Text variant="micro" className="text-white/60">
            LESSON {index} OF {lessonsOf(c).length}
          </Text>
        </View>
      </Animated.View>

      <View className="flex-1" />

      {done ? (
        <Animated.View entering={FadeIn} className="gap-section px-screen" style={{ paddingBottom: Math.max(insets.bottom, 16) + 16 }}>
          <View className="items-center gap-item">
            <View className="size-16 items-center justify-center rounded-full bg-primary">
              <Icon as={CheckIcon} size={30} className="text-primary-foreground" />
            </View>
            <Text className="font-display text-[28px] text-white">Lesson done</Text>
            <Text className="text-center text-white/75">“{l.title}” is ticked off.</Text>
          </View>
          {next ? (
            <Pressable onPress={() => router.replace({ pathname: '/lesson', params: { course: c.id, lesson: next.id } })} accessibilityRole="button" className="h-[52px] flex-row items-center justify-center gap-group rounded-full bg-primary active:opacity-90">
              <Icon as={SkipForwardIcon} size={18} className="text-[#18181b]" />
              <Text className="font-medium text-[#18181b]">Next: {next.title}</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => router.back()} accessibilityRole="button" className="h-[52px] items-center justify-center rounded-full border border-white/40 active:bg-white/10">
            <Text className="font-medium text-white">{next ? 'Back to the course' : 'Finish the course'}</Text>
          </Pressable>
        </Animated.View>
      ) : (
        <Animated.View style={[fade, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]} className="gap-section px-screen">
          <Text className="font-display text-[28px] leading-[34px] text-white">{l.title}</Text>
          <View>
            <Slider
              minimumValue={0}
              maximumValue={l.seconds}
              step={1}
              value={elapsed}
              onSlidingStart={touch}
              onValueChange={(v) => {
                touch();
                setElapsed(v);
              }}
              minimumTrackTintColor="#ffffff"
              maximumTrackTintColor="rgba(255,255,255,0.25)"
              thumbTintColor="#ffffff"
              accessibilityLabel="Position"
            />
            <View className="flex-row justify-between">
              <Text variant="caption" className="text-white/60" style={{ fontVariant: ['tabular-nums'] }}>
                {clock(elapsed)}
              </Text>
              <Text variant="caption" className="text-white/60" style={{ fontVariant: ['tabular-nums'] }}>
                -{clock(l.seconds - elapsed)}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center justify-center gap-section">
            <Pressable onPress={() => skip(-15)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back 15 seconds" className="size-14 items-center justify-center rounded-full active:bg-white/15">
              <Icon as={RotateCcwIcon} size={26} className="text-white" />
            </Pressable>
            <Pressable
              onPress={() => {
                touch();
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setPlaying(!playing);
              }}
              accessibilityRole="button"
              accessibilityLabel={playing ? 'Pause' : 'Play'}
              className="size-20 items-center justify-center rounded-full bg-white active:opacity-85">
              <Icon as={playing ? PauseIcon : PlayIcon} size={30} className="text-black" fill="#000000" />
            </Pressable>
            <Pressable onPress={() => skip(15)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Forward 15 seconds" className="size-14 items-center justify-center rounded-full active:bg-white/15">
              <Icon as={RotateCwIcon} size={26} className="text-white" />
            </Pressable>
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}
