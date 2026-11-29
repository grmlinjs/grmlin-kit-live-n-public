import { router } from 'expo-router';
import { CreditCardIcon, PieChartIcon, SendIcon, ShieldCheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { FlatList, Image, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { signIn } from '@/lib/bank/store';
import { cn } from '@/lib/utils';

// The first thing a new person sees. A brand screen: ink and green in both
// light and dark mode.
const SLIDES = [
  { icon: SendIcon, title: 'Send money in seconds', text: 'Pay friends and family with a few taps, free.' },
  { icon: ShieldCheckIcon, title: 'Safe by design', text: 'Freeze a card in one tap, and choose exactly where it works.' },
  { icon: PieChartIcon, title: 'See where it goes', text: 'Spending by month, every bill and subscription in one place.' },
  { icon: CreditCardIcon, title: 'All your cards', text: 'Add your cards, see the details and set your limits.' },
];

export default function Welcome() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [page, setPage] = React.useState(0);

  return (
    <View className="flex-1 bg-[#18181b]" style={{ paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 16) }}>
      <View className="flex-row items-center gap-group px-screen">
        <Image source={require('@/assets/brand/logo-mark.png')} className="size-9" />
        <Text className="font-display text-[22px] text-white">Grmlin Bank</Text>
      </View>

      <FlatList
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.title}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={{ width }} className="justify-center gap-item px-screen">
            <View className="size-20 items-center justify-center rounded-[24px] bg-primary">
              <Icon as={item.icon} size={36} className="text-[#18181b]" />
            </View>
            <Text className="font-display text-[34px] leading-[40px] text-white">{item.title}</Text>
            <Text className="text-[17px] leading-6 text-white/75">{item.text}</Text>
          </View>
        )}
      />

      <View className="gap-item px-screen">
        <View className="flex-row justify-center gap-group pb-item" accessibilityLabel={`Page ${page + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <View key={s.title} className={cn('h-2 rounded-full', i === page ? 'w-6 bg-primary' : 'w-2 bg-white/35')} />
          ))}
        </View>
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
