import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { PlayIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, cancelAnimation } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { phaseAt } from '@/lib/zen/breath';
import { BREATH_PATTERNS, PHASE_LABEL } from '@/lib/zen/data';
import { clock } from '@/lib/zen/time';
import { useColorScheme } from '@/lib/useColorScheme';

// Guided breathing: a soft tide rises as you breathe in, holds, and falls as
// you breathe out. Tap anywhere to pause.
export default function Breathing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = BREATH_PATTERNS.find((x) => x.id === id) ?? BREATH_PATTERNS[0]!;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const total = p.minutes * 60;

  const [elapsed, setElapsed] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const { phase, index, left } = phaseAt(p.phases, elapsed);
  const cycle = p.phases.reduce((a, x) => a + x.seconds, 0);
  // Changes once per phase: "cycle 3, phase 1".
  const phaseKey = `${Math.floor(elapsed / cycle)}-${index}`;

  // Where the tide's top sits: high when full of breath, low when empty.
  const HIGH = height * 0.4;
  const LOW = height * 0.74;
  const top = useSharedValue(LOW);

  React.useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [paused]);

  // Each new phase: move the tide over the phase's length, and a soft buzz.
  React.useEffect(() => {
    if (paused) {
      cancelAnimation(top);
      return;
    }
    Haptics.impactAsync(phase.type === 'hold' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft);
    if (phase.type !== 'hold')
      top.value = withTiming(phase.type === 'in' ? HIGH : LOW, { duration: left * 1000, easing: Easing.inOut(Easing.ease) });
    // Only when the phase changes or after a pause, not every second.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseKey, paused]);

  React.useEffect(() => {
    if (elapsed >= total)
      router.replace({ pathname: '/complete', params: { title: p.title, seconds: String(total) } });
  }, [elapsed, total, p.title]);

  const tide = useAnimatedStyle(() => ({ transform: [{ translateY: top.value }] }));
  const tideWidth = width * 2.4;

  return (
    <Pressable className="flex-1 bg-background" onPress={() => setPaused(!paused)} accessibilityRole="button" accessibilityLabel={paused ? 'Resume' : 'Pause'}>
      <Animated.View
        pointerEvents="none"
        style={[tide, { position: 'absolute', left: (width - tideWidth) / 2, width: tideWidth, height: height * 1.2, borderTopLeftRadius: tideWidth / 2, borderTopRightRadius: tideWidth / 2, backgroundColor: colors.primary, opacity: 0.85 }]}
      />
      <View className="flex-row items-center justify-between px-screen" style={{ paddingTop: insets.top + 8 }}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close" className="size-11 items-center justify-center rounded-full bg-muted active:opacity-70">
          <Icon as={XIcon} size={22} className="text-foreground" />
        </Pressable>
        <Text variant="micro" className="tracking-[2px] text-muted-foreground">
          {p.title.toUpperCase()}
        </Text>
        <View className="size-11" />
      </View>

      <View className="items-center gap-group" style={{ marginTop: height * 0.14 }}>
        {paused ? (
          <Icon as={PlayIcon} size={36} className="text-foreground" fill={colors.foreground} />
        ) : (
          <>
            <Text className="font-display text-[34px] leading-[40px]">{PHASE_LABEL[phase.type]}</Text>
            <Text variant="heading" className="text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>
              {left}
            </Text>
          </>
        )}
      </View>

      <View className="absolute left-0 right-0 items-center gap-line" style={{ bottom: Math.max(insets.bottom, 16) + 24 }}>
        <Text className="font-medium text-primary-foreground" style={{ fontVariant: ['tabular-nums'] }}>
          {clock(total - elapsed)} left
        </Text>
        <Text variant="caption" className="text-primary-foreground/70">
          {paused ? 'Tap to carry on' : 'Tap to pause'}
        </Text>
      </View>
    </Pressable>
  );
}
