import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { FlatList, Image, Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { SLIDES } from '@/lib/shoes/sample';
import { cn } from '@/lib/utils';

type Slide = (typeof SLIDES)[number];

// Home: one shoe per screen, swiped up and down. The photo drifts slowly
// while it's on screen. (The reference plays videos here; drop an
// expo-video player in place of the Image to do the same.)
export default function Home() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const [active, setActive] = React.useState(0);

  return (
    <View className="flex-1 bg-black">
      {focused ? <StatusBar style="light" /> : null}
      <FlatList
        data={SLIDES}
        keyExtractor={(s) => s.productId}
        renderItem={({ item, index }) => <SlideView slide={item} active={focused && index === active} width={width} height={height} bottom={insets.bottom} />}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setActive(Math.round(e.nativeEvent.contentOffset.y / height))}
        getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
      />

      {/* The shop's name over the top. */}
      <View pointerEvents="none" className="absolute inset-x-0 top-0 flex-row items-center gap-group px-screen" style={{ paddingTop: insets.top + 8 }}>
        <Image source={require('@/assets/brand/logo-mark.png')} style={{ width: 28, height: 28 }} />
        <Text variant="subheading" className="font-display text-white">
          Grmlin Shoes
        </Text>
      </View>

      {/* Where you are in the feed. */}
      <View pointerEvents="none" className="absolute right-5 gap-group" style={{ top: height / 2 - 40 }}>
        {SLIDES.map((_, i) => (
          <View key={i} className={cn('w-1 rounded-full', i === active ? 'bg-primary' : 'bg-white/40')} style={{ height: i === active ? 20 : 6 }} />
        ))}
      </View>
    </View>
  );
}

function SlideView({ slide, active, width, height, bottom }: { slide: Slide; active: boolean; width: number; height: number; bottom: number }) {
  const scale = useSharedValue(1);
  React.useEffect(() => {
    if (active) scale.value = withRepeat(withTiming(1.12, { duration: 9000, easing: Easing.inOut(Easing.quad) }), -1, true);
    else {
      cancelAnimation(scale);
      scale.value = withTiming(1, { duration: 300 });
    }
  }, [active, scale]);
  const drift = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={{ width, height }} className="overflow-hidden">
      <Animated.Image source={IMG[slide.image]} style={[{ width, height }, drift]} resizeMode="cover" accessibilityIgnoresInvertColors />
      {/* Dark at the bottom so the words read on any photo. */}
      <Svg width={width} height={height * 0.6} style={{ position: 'absolute', bottom: 0 }}>
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0} />
            <Stop offset="0.45" stopColor="#000" stopOpacity={0.5} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.92} />
          </LinearGradient>
        </Defs>
        <Rect width={width} height={height * 0.6} fill="url(#fade)" />
      </Svg>
      <View className="absolute inset-x-0 gap-group px-8" style={{ bottom: Math.max(bottom, 12) + 64 + 40 }}>
        <Text variant="caption" className="font-semibold uppercase tracking-widest text-primary">
          {slide.kicker}
        </Text>
        <Text variant="display" className="text-white">
          {slide.title}
        </Text>
        <Text variant="subheading" className="text-white/75">
          {slide.text}
        </Text>
        <Pressable
          onPress={() => router.push({ pathname: '/product/[id]', params: { id: slide.productId } })}
          accessibilityRole="button"
          className="mt-item h-11 justify-center self-start rounded-full bg-primary px-6 active:opacity-90">
          <Text className="font-semibold text-primary-foreground">Shop now</Text>
        </Pressable>
      </View>
    </View>
  );
}
