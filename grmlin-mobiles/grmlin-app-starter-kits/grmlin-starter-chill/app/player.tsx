import Slider from '@react-native-community/slider';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronDownIcon, HeartIcon, PauseIcon, PlayIcon, RotateCcwIcon, RotateCwIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DriftBackground } from '@/components/zen/drift-background';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { SESSIONS, sessionById } from '@/lib/zen/data';
import { SOUNDS, useMeditationAudio } from '@/lib/zen/sounds';
import { isFavorite, toggleFavorite, useCalm } from '@/lib/zen/store';
import { clock } from '@/lib/zen/time';

// The session player. UI only: the time is a timer and the sound is the
// starter's ambient loop; give each session its own audio file and play it here.
export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = sessionById(id) ?? SESSIONS[0]!;
  const calm = useCalm();
  const insets = useSafeAreaInsets();
  useMeditationAudio();
  const audio = useAudioPlayer(SOUNDS.ambient);

  const [elapsed, setElapsed] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [lastTouch, setLastTouch] = React.useState(Date.now());
  const fav = isFavorite(calm, s.id);

  // The clock: one second at a time while playing.
  React.useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setElapsed((e) => Math.min(e + 1, s.seconds)), 1000);
    return () => clearInterval(t);
  }, [playing, s.seconds]);

  // The sound follows play/pause, and loops softly.
  React.useEffect(() => {
    try {
      audio.loop = true;
      audio.volume = 0.6;
      if (playing) audio.play();
      else audio.pause();
    } catch {
      // No sound is better than a crash.
    }
  }, [playing, audio]);

  // Finished: record it, then celebrate.
  React.useEffect(() => {
    if (elapsed < s.seconds) return;
    setPlaying(false);
    router.replace({ pathname: '/complete', params: { title: s.title, seconds: String(s.seconds), sessionId: s.id } });
  }, [elapsed, s]);

  // Controls fade after 10 seconds of playing untouched; any tap brings them back.
  const opacity = useSharedValue(1);
  React.useEffect(() => {
    opacity.value = withTiming(1, { duration: 200 });
    if (!playing) return;
    const t = setTimeout(() => (opacity.value = withTiming(0, { duration: 600 })), 10_000);
    return () => clearTimeout(t);
  }, [playing, lastTouch, opacity]);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const touch = () => setLastTouch(Date.now());

  const skip = (by: number) => {
    touch();
    Haptics.selectionAsync();
    setElapsed((e) => Math.max(0, Math.min(s.seconds - 1, e + by)));
  };

  return (
    <Pressable className="flex-1 bg-black" onPress={touch} accessible={false}>
      <DriftBackground category={s.category} />

      <Animated.View style={[fade, { paddingTop: insets.top + 8 }]} className="flex-row items-center justify-between px-screen">
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close" className="size-11 items-center justify-center rounded-full bg-white/15 active:bg-white/25">
          <Icon as={ChevronDownIcon} size={22} className="text-white" />
        </Pressable>
        <Text variant="micro" className="tracking-[2px] text-white/70">
          NOW PLAYING
        </Text>
        <Pressable onPress={() => toggleFavorite(s.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={fav ? 'Remove from favourites' : 'Add to favourites'} className="size-11 items-center justify-center rounded-full bg-white/15 active:bg-white/25">
          <Icon as={HeartIcon} size={20} className="text-white" fill={fav ? '#ffffff' : undefined} />
        </Pressable>
      </Animated.View>

      <View className="flex-1" />

      <Animated.View style={[fade, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]} className="gap-section px-screen">
        <View className="gap-line">
          <Text className="font-display text-[28px] leading-[34px] text-white">{s.title}</Text>
          <Text className="text-white/70">
            {s.subtitle} · {s.narrator}
          </Text>
        </View>
        <View>
          <Slider
            minimumValue={0}
            maximumValue={s.seconds}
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
              -{clock(s.seconds - elapsed)}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center justify-center gap-section">
          <Pressable onPress={() => skip(-15)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back 15 seconds" className="size-14 items-center justify-center rounded-full active:bg-white/15">
            <Icon as={RotateCcwIcon} size={26} className="text-white" />
            <Text variant="micro" className="absolute text-white" style={{ fontSize: 9 }}>
              15
            </Text>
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
            <Text variant="micro" className="absolute text-white" style={{ fontSize: 9 }}>
              15
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </Pressable>
  );
}
