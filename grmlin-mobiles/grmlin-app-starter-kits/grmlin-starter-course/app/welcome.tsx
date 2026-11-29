import { router } from 'expo-router';
import { useEffect } from 'react';
import { Image, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseArt } from '@/components/learn/course-art';
import { Text } from '@/components/ui/text';
import { COURSES } from '@/lib/learn/data';
import { signIn } from '@/lib/learn/store';

// Three columns of course artwork drifting up and down behind the welcome.
function Column({ start, up, duration, width }: { start: number; up: boolean; duration: number; width: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [t, duration]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (up ? -1 : 1) * t.value * 220 - (up ? 0 : 220) }] }));
  const items = [...COURSES, ...COURSES].slice(start, start + 6);
  return (
    <Animated.View style={[style, { width, gap: 12 }]}>
      {items.map((c, i) => (
        <View key={`${c.id}${i}`} className="overflow-hidden rounded-[20px]" style={{ height: width * 1.35 }}>
          <CourseArt category={c.category} seed={c.id} className="absolute inset-0" iconSize={30} />
          <View className="flex-1 justify-end p-3">
            <Text numberOfLines={2} className="font-semibold text-white">
              {c.title}
            </Text>
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

export default function Welcome() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const col = (width - 24 * 2 - 12 * 2) / 3 + 24;

  return (
    <View className="flex-1 bg-black">
      <View className="absolute inset-0 flex-row justify-center gap-3" style={{ top: -40 }}>
        <Column start={0} up width={col} duration={16000} />
        <Column start={3} up={false} width={col} duration={12000} />
        <Column start={6} up width={col} duration={18000} />
      </View>
      <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.85)', '#000000']} locations={[0, 0.45, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.65 }} />
      <View className="flex-1 justify-end gap-item px-screen" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        <View className="flex-row items-center gap-group">
          <Image source={require('@/assets/brand/logo-mark.png')} className="size-8" />
          <Text className="font-display text-[20px] text-white">Grmlin Learn</Text>
        </View>
        <Text className="font-display text-[44px] leading-[48px] text-white">Learn from{'\n'}the best.</Text>
        <Text className="pb-group text-[17px] leading-6 text-white/75">Short, practical courses from people who do it for a living.</Text>
        <Pressable onPress={() => router.push('/sign-up')} accessibilityRole="button" className="h-[52px] items-center justify-center rounded-full bg-primary active:opacity-90">
          <Text className="font-medium text-[#18181b]">Create a free account</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/sign-in')} accessibilityRole="button" className="h-[52px] items-center justify-center rounded-full border border-white/40 active:bg-white/10">
          <Text className="font-medium text-white">Sign in</Text>
        </Pressable>
        <View className="flex-row gap-group">
          {/* UI only: these sign straight in. Wire them to Apple and Google sign-in. */}
          {(Platform.OS === 'ios' ? ['Apple', 'Google'] : ['Google']).map((p) => (
            <Pressable key={p} onPress={signIn} accessibilityRole="button" className="h-[52px] flex-1 items-center justify-center rounded-full bg-white/10 active:bg-white/20">
              <Text className="font-medium text-white">Continue with {p}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
