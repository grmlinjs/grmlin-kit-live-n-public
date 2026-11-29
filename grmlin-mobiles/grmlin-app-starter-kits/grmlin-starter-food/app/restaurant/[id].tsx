import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeftIcon, ClockIcon, MapPinIcon, PlusIcon, ShareIcon, TicketPercentIcon, BikeIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chips } from '@/components/app/chips';
import { tryAdd } from '@/components/eats/add';
import { BasketBar, FavouriteButton, Rating } from '@/components/eats/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { etaText, money } from '@/lib/eats/logic';
import { menuOf, restaurant } from '@/lib/eats/sample';
import { useEats } from '@/lib/eats/store';
import type { Dish } from '@/lib/eats/types';
import { cn } from '@/lib/utils';

export default function RestaurantPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { basket } = useEats();
  const r = restaurant(id);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sectionY = React.useRef<Record<string, number>>({});
  const menu = r ? menuOf(r.id) : [];
  const [section, setSection] = React.useState(menu[0]?.title ?? '');
  if (!r) return null;
  const inBasket = (dishId: string) => (basket.restaurantId === r.id ? basket.lines.filter((l) => l.dishId === dishId).reduce((s, l) => s + l.qty, 0) : 0);

  return (
    <View className="flex-1 bg-background">
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 96 }} contentContainerClassName="gap-section" stickyHeaderIndices={[2]}>
        {/* The photo, edge to edge. */}
        <Image source={IMG[r.image]} className="w-full bg-muted" style={{ aspectRatio: 4 / 3 }} resizeMode="cover" accessibilityIgnoresInvertColors />

        <View className="gap-item px-screen">
          <View className="gap-group">
            <Text variant="title">{r.name}</Text>
            <View className="flex-row flex-wrap items-center gap-x-group gap-y-line">
              <Rating value={r.rating} count={r.reviews} />
              <Text variant="callout" className="text-muted-foreground">
                · {r.tags}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-group">
            <Fact icon={ClockIcon} value={etaText(r)} label="Delivery" />
            <Fact icon={BikeIcon} value={r.fee ? money(r.fee) : 'Free'} label="Delivery fee" />
            <Fact icon={MapPinIcon} value={`${r.miles} mi`} label="Away" />
          </View>
          {r.deal ? (
            <View className="flex-row items-center gap-item rounded-card bg-foreground p-item">
              <Icon as={TicketPercentIcon} size={20} className="text-primary" />
              <Text variant="callout" className="min-w-0 flex-1 text-background">
                <Text variant="callout" className="font-semibold text-primary">
                  {r.deal}
                </Text>{' '}
                on this restaurant today
              </Text>
            </View>
          ) : null}
        </View>

        {/* Menu sections: tap to jump. Stays at the top while scrolling. */}
        <View className="bg-background py-group pl-screen">
          <Chips
            options={menu.map((m) => ({ value: m.title, label: m.title }))}
            value={section}
            onChange={(t) => {
              setSection(t);
              scroll.current?.scrollTo({ y: (sectionY.current[t] ?? 0) - 56, animated: true });
            }}
          />
        </View>

        {menu.map((m) => (
          <View key={m.title} className="gap-group px-screen" onLayout={(e) => (sectionY.current[m.title] = e.nativeEvent.layout.y)}>
            <Text variant="heading">{m.title}</Text>
            {m.dishes.map((d, i) => (
              <DishRow key={d.id} dish={d} first={i === 0} count={inBasket(d.id)} onAdd={() => tryAdd(r.id, { dishId: d.id, qty: 1, sizeId: d.sizes?.[0]?.id, extraIds: [] }, basket)} />
            ))}
          </View>
        ))}
      </ScrollView>

      {/* Over the photo: back, share, favourite. */}
      <View pointerEvents="box-none" className="absolute inset-x-0 top-0 flex-row items-center justify-between px-item" style={{ paddingTop: insets.top + 4 }}>
        <RoundButton icon={ChevronLeftIcon} label="Back" onPress={() => router.back()} />
        <View className="flex-row gap-group">
          <RoundButton icon={ShareIcon} label="Share" onPress={() => Share.share({ message: `${r.name} on Grmlin Eats` })} />
          <FavouriteButton id={r.id} />
        </View>
      </View>

      <BasketBar bottom={insets.bottom + 12} />
    </View>
  );
}

function Fact({ icon, value, label }: { icon: typeof ClockIcon; value: string; label: string }) {
  return (
    <View className="flex-1 items-center gap-line rounded-card bg-muted px-group py-item">
      <Icon as={icon} size={18} className="text-muted-foreground" />
      <Text variant="callout" numberOfLines={1} className="font-semibold">
        {value}
      </Text>
      <Text variant="caption" className="text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}

function RoundButton({ icon, label, onPress }: { icon: typeof ClockIcon; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} className="size-10 items-center justify-center rounded-full bg-background/90 active:opacity-70">
      <Icon as={icon} size={20} className="text-foreground" />
    </Pressable>
  );
}

/**
 * A dish: words on the left, photo on the right with a + on its corner. The
 * row opens the dish (sizes, extras, a note); the + adds it as it comes.
 */
function DishRow({ dish, first, count, onAdd }: { dish: Dish; first: boolean; count: number; onAdd: () => void }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/dish/[id]', params: { id: dish.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${dish.name}, ${money(dish.price)}`}
      className={cn('flex-row items-center gap-item py-item active:opacity-80', !first && 'border-t border-hairline border-border')}>
      <View className="min-w-0 flex-1 gap-line">
        <Text className="font-semibold">
          {count ? <Text className="font-semibold text-brand-text">{count}× </Text> : null}
          {dish.name}
        </Text>
        <Text variant="callout" numberOfLines={2} className="text-muted-foreground">
          {dish.description}
        </Text>
        <View className="flex-row items-center gap-group pt-line">
          <Text variant="callout" className="font-semibold">
            {money(dish.price)}
          </Text>
          {dish.popular ? (
            <Text variant="caption" className="font-medium text-brand-text">
              Popular
            </Text>
          ) : null}
          {dish.veg ? (
            <Text variant="caption" className="text-muted-foreground">
              Veggie
            </Text>
          ) : null}
        </View>
      </View>
      <View>
        <Image source={IMG[dish.image]} className="size-24 rounded-card bg-muted" resizeMode="cover" />
        <Pressable
          onPress={dish.sizes || dish.extras ? () => router.push({ pathname: '/dish/[id]', params: { id: dish.id } }) : onAdd}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Add ${dish.name}`}
          className="absolute -bottom-2 -right-2 size-9 items-center justify-center rounded-full border-2 border-background bg-primary active:opacity-80">
          <Icon as={PlusIcon} size={18} className="text-primary-foreground" />
        </Pressable>
      </View>
    </Pressable>
  );
}
