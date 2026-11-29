import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { HeartIcon, StarIcon } from 'lucide-react-native';
import { Image, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { deliveryLine, itemCount, money, subtotal } from '@/lib/eats/logic';
import { restaurant as restaurantById } from '@/lib/eats/sample';
import { toggleFavourite, useEats } from '@/lib/eats/store';
import type { Restaurant } from '@/lib/eats/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

/** ★ 4.7 (1,240) */
export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  const { colors } = useColorScheme();
  return (
    <View className={cn('flex-row items-center gap-1', className)}>
      <Icon as={StarIcon} size={14} className="text-warning" fill={colors.warning} />
      <Text variant="callout" className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
        {value.toFixed(1)}
      </Text>
      {count !== undefined ? (
        <Text variant="callout" className="text-muted-foreground">
          ({count.toLocaleString('en-GB')})
        </Text>
      ) : null}
    </View>
  );
}

/** A deal on a photo: Grmlin's dark pill with green text. */
export function DealBadge({ label, className }: { label: string; className?: string }) {
  return (
    <View className={cn('self-start rounded-full bg-foreground px-3 py-1', className)}>
      <Text variant="caption" className="font-semibold text-primary">
        {label}
      </Text>
    </View>
  );
}

/** The heart on a restaurant's photo. */
export function FavouriteButton({ id, className }: { id: string; className?: string }) {
  const { favourites } = useEats();
  const { colors } = useColorScheme();
  const on = favourites.includes(id);
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        toggleFavourite(id);
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Remove from favourites' : 'Add to favourites'}
      className={cn('size-10 items-center justify-center rounded-full bg-background/90 active:opacity-70', className)}>
      <Icon as={HeartIcon} size={20} className={on ? 'text-destructive' : 'text-foreground'} fill={on ? colors.destructive : 'none'} />
    </Pressable>
  );
}

/**
 * A restaurant. `wide`: full width, for lists. `tile`: for a row that scrolls
 * sideways. Photos keep a 4:3 shape so the row lines up.
 */
export function RestaurantCard({ r, variant = 'wide', width }: { r: Restaurant; variant?: 'wide' | 'tile'; width?: number }) {
  const tile = variant === 'tile';
  return (
    <Link href={{ pathname: '/restaurant/[id]', params: { id: r.id } }} asChild>
      <Pressable style={tile ? { width: width ?? 240 } : undefined} className="gap-group active:opacity-80" accessibilityRole="button" accessibilityLabel={`${r.name}, ${r.tags}, rated ${r.rating}`}>
        <View>
          <Image source={IMG[r.image]} className="w-full rounded-card bg-muted" style={{ aspectRatio: tile ? 4 / 3 : 16 / 9 }} resizeMode="cover" />
          {r.deal ? <DealBadge label={r.deal} className="absolute left-2 top-2" /> : null}
          <FavouriteButton id={r.id} className="absolute right-2 top-2" />
        </View>
        <View className="gap-line">
          <View className="flex-row items-center justify-between gap-group">
            <Text numberOfLines={1} className="min-w-0 flex-1 font-semibold">
              {r.name}
            </Text>
            <Rating value={r.rating} />
          </View>
          <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
            {tile ? deliveryLine(r) : `${r.tags} · ${deliveryLine(r)}`}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

/** A small square for "Order again". */
export function SmallRestaurant({ r }: { r: Restaurant }) {
  return (
    <Link href={{ pathname: '/restaurant/[id]', params: { id: r.id } }} asChild>
      <Pressable style={{ width: 132 }} className="gap-group active:opacity-80" accessibilityRole="button">
        <Image source={IMG[r.image]} className="w-full rounded-card bg-muted" style={{ aspectRatio: 1 }} resizeMode="cover" />
        <View className="gap-line">
          <Text variant="callout" numberOfLines={1} className="font-semibold">
            {r.name}
          </Text>
          <Text variant="caption" className="text-muted-foreground">
            {r.eta[0]}–{r.eta[1]} min
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

/**
 * "View basket · 3 · £24.50": stays at the bottom while there's food in the
 * basket. Shows nothing when it's empty.
 */
export function BasketBar({ bottom = 12 }: { bottom?: number }) {
  const { basket } = useEats();
  if (!basket.lines.length || !basket.restaurantId) return null;
  const r = restaurantById(basket.restaurantId);
  return (
    <View pointerEvents="box-none" className="absolute inset-x-0 px-screen" style={{ bottom }}>
      <Pressable
        onPress={() => router.push('/basket')}
        accessibilityRole="button"
        accessibilityLabel={`View basket, ${itemCount(basket.lines)} items, ${money(subtotal(basket.lines))}`}
        className="h-[52px] flex-row items-center gap-item rounded-full bg-primary px-2 active:opacity-90"
        style={{ shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
        <View className="size-9 items-center justify-center rounded-full bg-primary-foreground">
          <Text variant="callout" className="font-semibold text-primary">
            {itemCount(basket.lines)}
          </Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text className="font-semibold text-primary-foreground">View basket</Text>
          {r ? (
            <Text variant="caption" numberOfLines={1} className="text-primary-foreground/80">
              {r.name}
            </Text>
          ) : null}
        </View>
        <Text className="pr-3 font-semibold text-primary-foreground" style={{ fontVariant: ['tabular-nums'] }}>
          {money(subtotal(basket.lines))}
        </Text>
      </Pressable>
    </View>
  );
}
