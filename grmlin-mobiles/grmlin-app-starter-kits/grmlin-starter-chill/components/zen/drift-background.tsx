import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import type { CategoryId } from '@/lib/zen/data';
import { CATEGORIES } from '@/lib/zen/data';

// A slow, breathing background for the player: the category's colours with
// two soft lights drifting. Calm movement instead of a video.
export function DriftBackground({ category }: { category: CategoryId }) {
  const c = CATEGORIES.find((x) => x.id === category)!;
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [t]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: -40 + t.value * 80 }, { translateY: t.value * 60 }, { scale: 1 + t.value * 0.15 }] }));
  const b = useAnimatedStyle(() => ({ transform: [{ translateX: 30 - t.value * 70 }, { translateY: -t.value * 50 }, { scale: 1.1 - t.value * 0.1 }] }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={[c.colors[0], '#0b0b0f']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      <Animated.View style={[a, { position: 'absolute', top: '12%', left: '10%', width: 320, height: 320, borderRadius: 160, backgroundColor: c.colors[1], opacity: 0.35 }]} />
      <Animated.View style={[b, { position: 'absolute', top: '38%', right: '-10%', width: 260, height: 260, borderRadius: 130, backgroundColor: c.colors[0], opacity: 0.45 }]} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.25)' }]} />
    </View>
  );
}
