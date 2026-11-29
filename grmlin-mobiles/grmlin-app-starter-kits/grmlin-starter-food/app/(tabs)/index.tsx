import { Link, router } from 'expo-router';
import { BikeIcon, ChevronDownIcon, ChevronRightIcon, HeartIcon, SearchIcon } from 'lucide-react-native';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderIcon, SectionHeader } from '@/components/app/bits';
import { BasketBar, RestaurantCard, SmallRestaurant } from '@/components/eats/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { progressAt, STEPS } from '@/lib/eats/logic';
import { CUISINES, RESTAURANTS, restaurant } from '@/lib/eats/sample';
import { useEats } from '@/lib/eats/store';
import { useNow } from '@/lib/eats/use-now';

export default function Home() {
  const insets = useSafeAreaInsets();
  const now = useNow(5000);
  const { addresses, addressId, orders } = useEats();
  const address = addresses.find((a) => a.id === addressId) ?? addresses[0]!;
  const again = [...new Set(orders.map((o) => o.restaurantId))].map((id) => restaurant(id)!).filter(Boolean);
  const live = orders.find((o) => progressAt(o.placedAt, now).status !== 'delivered');

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 96 }} contentContainerClassName="gap-section">
        {/* Where it's going, and the way to search. */}
        <View className="gap-item px-screen">
          <View className="flex-row items-center justify-between">
            <Link href="/addresses" asChild>
              <Pressable className="min-w-0 flex-1 gap-line active:opacity-70" accessibilityRole="button" accessibilityLabel={`Deliver to ${address.label}, ${address.line}. Change.`}>
                <Text variant="caption" className="text-muted-foreground">
                  Deliver to
                </Text>
                <View className="flex-row items-center gap-1">
                  <Text numberOfLines={1} className="shrink font-semibold">
                    {address.label} · {address.line}
                  </Text>
                  <Icon as={ChevronDownIcon} size={16} className="text-brand-text" />
                </View>
              </Pressable>
            </Link>
            <HeaderIcon icon={HeartIcon} label="Favourites" href="/favourites" />
          </View>
          <Text variant="display">What are you hungry for?</Text>
          <Pressable
            onPress={() => router.navigate('/search')}
            accessibilityRole="search"
            className="h-[52px] flex-row items-center gap-group rounded-full border border-hairline border-border bg-card px-item active:bg-muted">
            <Icon as={SearchIcon} size={20} className="text-muted-foreground" />
            <Text className="text-muted-foreground">Restaurants, dishes, cuisines</Text>
          </Pressable>
        </View>

        {/* Cuisines. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-item px-screen">
          {CUISINES.map((c) => (
            <Link key={c.id} href={{ pathname: '/search', params: { cuisine: c.id } }} asChild>
              <Pressable className="items-center gap-group active:opacity-70" accessibilityRole="button">
                <Image source={IMG[c.image]} className="size-16 rounded-full bg-muted" resizeMode="cover" />
                <Text variant="caption" className="font-medium">
                  {c.label}
                </Text>
              </Pressable>
            </Link>
          ))}
        </ScrollView>

        {/* An order on its way. */}
        {live ? (
          <View className="px-screen">
            <Link href={{ pathname: '/order/[id]', params: { id: live.id } }} asChild>
              <Pressable className="flex-row items-center gap-item rounded-card bg-primary p-item active:opacity-90" accessibilityRole="button">
                <View className="size-11 items-center justify-center rounded-full bg-primary-foreground">
                  <Icon as={BikeIcon} size={22} className="text-primary" />
                </View>
                <View className="min-w-0 flex-1 gap-line">
                  <Text className="font-semibold text-primary-foreground">{STEPS[progressAt(live.placedAt, now).step]!.label}</Text>
                  <Text variant="callout" numberOfLines={1} className="text-primary-foreground/80">
                    {restaurant(live.restaurantId)?.name} · Track your order
                  </Text>
                </View>
                <Icon as={ChevronRightIcon} size={20} className="text-primary-foreground" />
              </Pressable>
            </Link>
          </View>
        ) : null}

        {/* Grmlin's deal banner: dark, with the green. */}
        <View className="px-screen">
          <Link href="/deals" asChild>
            <Pressable className="flex-row items-center gap-item overflow-hidden rounded-card bg-foreground p-item active:opacity-90" accessibilityRole="button">
              <View className="min-w-0 flex-1 gap-group">
                <Text variant="heading" className="text-background">
                  £5 off your first order
                </Text>
                <Text variant="callout" className="text-background/70">
                  On orders over £20. Use the code at checkout.
                </Text>
                <View className="self-start rounded-full bg-primary px-3 py-1">
                  <Text variant="caption" className="font-semibold text-primary-foreground">
                    GRMLIN5
                  </Text>
                </View>
              </View>
              <Image source={require('@/assets/brand/logo-mark.png')} style={{ width: 76, height: 76 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            </Pressable>
          </Link>
        </View>

        {again.length ? (
          <View className="gap-item">
            <View className="px-screen">
              <SectionHeader title="Order again" href="/orders" action="Orders" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-item px-screen">
              {again.map((r) => (
                <SmallRestaurant key={r.id} r={r} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View className="gap-item">
          <View className="px-screen">
            <SectionHeader title="Featured" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-item px-screen">
            {RESTAURANTS.filter((r) => r.featured).map((r) => (
              <RestaurantCard key={r.id} r={r} variant="tile" />
            ))}
          </ScrollView>
        </View>

        <View className="gap-section px-screen">
          <SectionHeader title="All restaurants" />
          {RESTAURANTS.map((r) => (
            <RestaurantCard key={r.id} r={r} />
          ))}
        </View>
      </ScrollView>
      <BasketBar />
    </View>
  );
}
