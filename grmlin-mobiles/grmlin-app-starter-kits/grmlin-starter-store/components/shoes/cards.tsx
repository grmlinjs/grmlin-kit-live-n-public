import * as Haptics from 'expo-haptics';
import { Link } from 'expo-router';
import { HeartIcon } from 'lucide-react-native';
import { Image, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { money } from '@/lib/shoes/logic';
import { toggleWish, useShoes } from '@/lib/shoes/store';
import type { Product } from '@/lib/shoes/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

// The grid: two columns, 18 from the edges, 16 between, photo boxes 160 tall.
export const GRID = { padding: 18, gap: 16, image: 160 } as const;

export function useCardWidth() {
  const { width } = useWindowDimensions();
  return (width - GRID.padding * 2 - GRID.gap) / 2;
}

/** Room at the end of a tab's scroll so the last thing clears the floating tab bar. */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 12) + 64 + 24;
}

/** New, Sale, Best seller: Grmlin's dark pill with green text. */
export function Badge({ label, className }: { label: string; className?: string }) {
  return (
    <View className={cn('self-start rounded-full bg-foreground px-2.5 py-1', className)}>
      <Text variant="micro" className="text-primary">
        {label}
      </Text>
    </View>
  );
}

export function WishButton({ id, size = 18, className }: { id: string; size?: number; className?: string }) {
  const { wishlist } = useShoes();
  const { colors } = useColorScheme();
  const on = wishlist.includes(id);
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        toggleWish(id);
      }}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn('size-9 items-center justify-center rounded-full bg-background/90 active:opacity-70', className)}>
      <Icon as={HeartIcon} size={size} className={on ? 'text-destructive' : 'text-foreground'} fill={on ? colors.destructive : 'none'} />
    </Pressable>
  );
}

/** £110 £140 */
export function Price({ p, big }: { p: Product; big?: boolean }) {
  return (
    <View className="flex-row items-baseline gap-group">
      <Text variant={big ? 'heading' : 'callout'} className={cn(!big && 'font-medium', p.was && 'text-destructive')}>
        {money(p.price)}
      </Text>
      {p.was ? (
        <Text variant={big ? 'default' : 'caption'} className="text-muted-foreground line-through">
          {money(p.was)}
        </Text>
      ) : null}
    </View>
  );
}

/** A shoe in the grid: the photo box, the name, the price. */
export function ProductCard({ p, width }: { p: Product; width: number }) {
  return (
    <Link href={{ pathname: '/product/[id]', params: { id: p.id } }} asChild>
      <Pressable style={{ width }} className="active:opacity-80" accessibilityRole="button" accessibilityLabel={`${p.name}, ${money(p.price)}`}>
        <View className="overflow-hidden rounded-card bg-muted" style={{ height: GRID.image, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}>
          <Image source={IMG[p.images[0]]} className="size-full" resizeMode="cover" />
          {p.badge ? <Badge label={p.badge} className="absolute left-2.5 top-2.5" /> : null}
          <WishButton id={p.id} size={16} className="absolute right-2 top-2 size-8" />
        </View>
        <View className="gap-line px-1 pb-item pt-group">
          <Text numberOfLines={1} className="font-semibold">
            {p.name}
          </Text>
          <Price p={p} />
        </View>
      </Pressable>
    </Link>
  );
}

/** Two columns of cards. */
export function ProductGrid({ products }: { products: Product[] }) {
  const w = useCardWidth();
  return (
    <View className="flex-row flex-wrap" style={{ paddingHorizontal: GRID.padding, columnGap: GRID.gap }}>
      {products.map((p) => (
        <ProductCard key={p.id} p={p} width={w} />
      ))}
    </View>
  );
}
