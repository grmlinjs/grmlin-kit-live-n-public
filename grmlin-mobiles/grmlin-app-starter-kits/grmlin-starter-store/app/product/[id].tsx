import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, ChevronLeftIcon, StarIcon } from 'lucide-react-native';
import * as React from 'react';
import { FlatList, Image, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Price, WishButton } from '@/components/shoes/cards';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { percentOff, reviewAverage } from '@/lib/shoes/logic';
import { ALL_SIZES, product } from '@/lib/shoes/sample';
import { addToBag } from '@/lib/shoes/store';
import type { Size } from '@/lib/shoes/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

const PHOTO = 335;

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { colors } = useColorScheme();
  const [photo, setPhoto] = React.useState(0);
  const [size, setSize] = React.useState<Size | null>(null);
  const [more, setMore] = React.useState(false);
  const [added, setAdded] = React.useState(false);
  const p = product(id);
  if (!p) return null;
  const shown = ALL_SIZES.filter((s) => s >= Math.min(...p.sizes) - 1 && s <= Math.max(...p.sizes) + 1);

  return (
    <View className="flex-1 bg-background">
      {/* Back and wishlist, over the page. */}
      <View className="flex-row items-center justify-between px-item pb-group" style={{ paddingTop: insets.top + 4 }}>
        <Pressable onPress={() => router.back()} hitSlop={6} accessibilityRole="button" accessibilityLabel="Back" className="size-11 items-center justify-center rounded-full bg-muted active:opacity-70">
          <Icon as={ChevronLeftIcon} size={22} className="text-foreground" />
        </Pressable>
        <WishButton id={p.id} size={20} className="size-11 bg-muted" />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Photos, swiped sideways. */}
        <FlatList
          data={p.images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(img) => img}
          onMomentumScrollEnd={(e) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <View style={{ width, height: PHOTO }} className="px-screen">
              <Image source={IMG[item]} className="size-full rounded-card bg-muted" resizeMode="cover" accessibilityIgnoresInvertColors />
            </View>
          )}
        />
        <View className="flex-row items-center gap-1.5 px-screen pt-item">
          {p.images.map((_, i) => (
            <View key={i} className={cn('h-1.5 rounded-full', i === photo ? 'bg-foreground' : 'bg-muted-foreground/40')} style={{ width: i === photo ? 18 : 6 }} />
          ))}
          {p.badge ? <Badge label={p.badge} className="ml-auto" /> : null}
        </View>

        <View className="gap-section px-screen pt-item">
          <View className="gap-group">
            <View className="gap-line">
              <Text variant="title">{p.name}</Text>
              <Text variant="callout" className="text-muted-foreground">
                {p.category} · {p.colour}
              </Text>
            </View>
            <View className="flex-row items-center gap-item">
              <Price p={p} big />
              {p.was ? (
                <View className="rounded-full bg-destructive/10 px-3 py-1">
                  <Text variant="caption" className="font-semibold text-destructive">
                    {percentOff(p)}% off
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View className="gap-group">
            <Text className="text-muted-foreground" numberOfLines={more ? undefined : 3}>
              {p.description}
            </Text>
            {more ? (
              <View className="gap-group pt-group">
                {p.details.map((d) => (
                  <View key={d} className="flex-row items-center gap-group">
                    <Icon as={CheckIcon} size={16} className="text-brand-text" />
                    <Text variant="callout">{d}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            <Pressable onPress={() => setMore((m) => !m)} hitSlop={8} accessibilityRole="button" className="self-start">
              <Text variant="callout" className="font-semibold underline">
                {more ? 'Less' : 'Details'}
              </Text>
            </Pressable>
          </View>

          {/* Sizes: sold out ones are crossed through. */}
          <View className="gap-item">
            <View className="flex-row items-baseline justify-between">
              <Text variant="subheading">Size (UK)</Text>
              <Text variant="callout" className="text-muted-foreground">
                {size ? `UK ${size} picked` : 'Pick one'}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-group">
              {shown.map((s) => {
                const stock = p.sizes.includes(s);
                const on = s === size;
                return (
                  <Pressable
                    key={s}
                    disabled={!stock}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setSize(s);
                      setAdded(false);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on, disabled: !stock }}
                    accessibilityLabel={stock ? `UK ${s}` : `UK ${s}, sold out`}
                    className={cn('h-11 min-w-14 items-center justify-center rounded-field border px-2', on ? 'border-foreground bg-foreground' : 'border-border', !stock && 'opacity-40')}>
                    <Text variant="callout" className={cn('font-semibold', on && 'text-background', !stock && 'line-through')}>
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Reviews. */}
          <View className="gap-item">
            <View className="flex-row items-center justify-between">
              <Text variant="subheading">Reviews</Text>
              <View className="flex-row items-center gap-1">
                <Icon as={StarIcon} size={16} className="text-warning" fill={colors.warning} />
                <Text className="font-semibold">{reviewAverage(p)}</Text>
                <Text variant="callout" className="text-muted-foreground">
                  ({p.reviews.length})
                </Text>
              </View>
            </View>
            {p.reviews.map((r, i) => (
              <View key={i} className={cn('gap-group pt-item', i > 0 && 'border-t border-hairline border-border')}>
                <View className="flex-row items-center gap-group">
                  <View className="size-9 items-center justify-center rounded-full bg-muted">
                    <Text variant="callout" className="font-semibold">
                      {r.name[0]}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text variant="callout" className="font-semibold">
                      {r.name}
                    </Text>
                    <Text variant="caption" className="text-muted-foreground">
                      {r.daysAgo === 1 ? 'Yesterday' : `${r.daysAgo} days ago`}
                    </Text>
                  </View>
                  <View className="flex-row">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Icon key={n} as={StarIcon} size={13} className={n <= r.rating ? 'text-warning' : 'text-muted-foreground'} fill={n <= r.rating ? colors.warning : 'none'} />
                    ))}
                  </View>
                </View>
                <Text variant="callout">{r.text}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <BottomBar>
        <Button
          size="lg"
          disabled={!size}
          onPress={() => {
            if (!size) return;
            if (added) return router.navigate('/bag');
            addToBag(p.id, size);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setAdded(true);
          }}>
          <Text>{!size ? 'Pick a size' : added ? 'Added · View bag' : 'Add to bag'}</Text>
        </Button>
      </BottomBar>
    </View>
  );
}
