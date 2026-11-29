import { router } from 'expo-router';
import { Image, Platform, Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DriftBackground } from '@/components/zen/drift-background';
import { Text } from '@/components/ui/text';
import { signIn } from '@/lib/zen/store';

// The first screen a new person sees: calm, moving light behind one line.
export default function Welcome() {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-black" style={{ paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) }}>
      <DriftBackground category="focus" />
      <View className="flex-row items-center gap-group px-screen">
        <Image source={require('@/assets/brand/logo-mark.png')} className="size-9" />
        <Text className="font-display text-[22px] text-white">Grmlin Calm</Text>
      </View>
      <Animated.View entering={FadeInDown.duration(700).delay(150)} className="flex-1 justify-end gap-item px-screen pb-section">
        <Text variant="micro" className="tracking-[2px] text-white/70">
          START YOUR PRACTICE
        </Text>
        <Text className="font-display text-[44px] leading-[48px] text-white">Find your{'\n'}inner calm.</Text>
        <Text className="text-[17px] leading-6 text-white/75">A few quiet minutes a day: guided sessions, breathing and sleep.</Text>
      </Animated.View>
      <View className="gap-item px-screen">
        <Pressable onPress={() => router.push('/sign-up')} accessibilityRole="button" className="h-[52px] items-center justify-center rounded-full bg-primary active:opacity-90">
          <Text className="font-medium text-[#18181b]">Create account</Text>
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
