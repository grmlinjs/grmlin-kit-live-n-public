import { router, useLocalSearchParams } from 'expo-router';
import { ListIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Rating } from '@/components/stays/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { money, searchStays } from '@/lib/stays/logic';
import type { Kind } from '@/lib/stays/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

// Prices on a drawn map (no map service, no keys). A real app puts
// react-native-maps here with each stay's real position.
export default function MapScreen() {
  const params = useLocalSearchParams<{ kind?: Kind | 'all' }>();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const [picked, setPicked] = React.useState<string | null>(null);
  const list = searchStays({ kind: params.kind ?? 'all' });
  const sel = list.find((s) => s.id === picked);
  const { w, h } = size;

  return (
    <View className="flex-1 bg-background">
      <View className="flex-1" onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {w ? (
          <Svg width={w} height={h} style={{ position: 'absolute' }}>
            {/* Sea, then a few made-up coastlines. */}
            <Path d={`M0 0 H${w} V${h} H0 Z`} fill={colors.info} opacity={0.12} />
            <Path d={`M${w * 0.15} ${h * 0.06} C${w * 0.42} ${h * 0.02} ${w * 0.5} ${h * 0.2} ${w * 0.46} ${h * 0.36} S${w * 0.5} ${h * 0.58} ${w * 0.3} ${h * 0.6} S${w * 0.12} ${h * 0.4} ${w * 0.2} ${h * 0.28} S${w * 0.05} ${h * 0.1} ${w * 0.15} ${h * 0.06} Z`} fill={colors.card} />
            <Path d={`M0 ${h * 0.66} C${w * 0.2} ${h * 0.62} ${w * 0.5} ${h * 0.66} ${w * 0.55} ${h * 0.74} S${w * 0.4} ${h * 0.95} ${w * 0.2} ${h * 0.96} S0 ${h * 0.9} 0 ${h * 0.85} Z`} fill={colors.card} />
            <Path d={`M${w * 0.78} ${h * 0.82} C${w * 0.9} ${h * 0.78} ${w} ${h * 0.84} ${w} ${h * 0.9} V${h} H${w * 0.8} C${w * 0.74} ${h * 0.94} ${w * 0.72} ${h * 0.86} ${w * 0.78} ${h * 0.82} Z`} fill={colors.card} />
          </Svg>
        ) : null}

        {/* A price on each stay. */}
        {w
          ? list.map((s) => {
              const on = s.id === picked;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setPicked(on ? null : s.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${s.title}, ${money(s.price)} a night`}
                  className={cn('absolute h-8 justify-center rounded-full border px-3', on ? 'border-foreground bg-foreground' : 'border-border bg-background')}
                  style={{ left: s.pin[0] * w - 30, top: s.pin[1] * h - 16, zIndex: on ? 2 : 1, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 }}>
                  <Text variant="callout" className={cn('font-semibold', on && 'text-background')}>
                    {money(s.price)}
                  </Text>
                </Pressable>
              );
            })
          : null}
      </View>

      <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close map" className="absolute left-item size-11 items-center justify-center rounded-full bg-background active:opacity-70" style={{ top: insets.top + 4 }}>
        <Icon as={XIcon} size={20} className="text-foreground" />
      </Pressable>

      {/* The picked stay, or the way back to the list. */}
      <View pointerEvents="box-none" className="absolute inset-x-0 px-item" style={{ bottom: Math.max(insets.bottom, 12) + 8 }}>
        {sel ? (
          <Pressable onPress={() => router.push({ pathname: '/stay/[id]', params: { id: sel.id } })} className="flex-row gap-item overflow-hidden rounded-card bg-card active:opacity-90" accessibilityRole="button" style={{ shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
            <Image source={IMG[sel.images[0]]} style={{ width: 120, height: 120 }} className="bg-muted" />
            <View className="min-w-0 flex-1 justify-center gap-line py-item pr-item">
              <Text numberOfLines={1} className="font-semibold">
                {sel.title}
              </Text>
              <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
                {sel.place}
              </Text>
              <Rating value={sel.rating} count={sel.reviewCount} />
              <Text variant="callout">
                <Text variant="callout" className="font-semibold">
                  {money(sel.price)}
                </Text>{' '}
                night
              </Text>
            </View>
          </Pressable>
        ) : (
          <View className="items-center">
            <Pressable onPress={() => router.back()} className="h-12 flex-row items-center gap-group rounded-full bg-foreground px-5 active:opacity-90" accessibilityRole="button">
              <Text className="font-semibold text-background">List</Text>
              <Icon as={ListIcon} size={18} className="text-primary" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
