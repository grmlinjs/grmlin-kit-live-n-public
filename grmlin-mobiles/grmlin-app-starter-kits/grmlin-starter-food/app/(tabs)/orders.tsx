import { Link, router } from 'expo-router';
import { BikeIcon, ChevronRightIcon, ReceiptTextIcon } from 'lucide-react-native';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { Panel, TabHeader } from '@/components/app/bits';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { itemCount, money, progressAt, STEPS } from '@/lib/eats/logic';
import { restaurant } from '@/lib/eats/sample';
import { reorder, useEats } from '@/lib/eats/store';
import { useNow } from '@/lib/eats/use-now';

export default function Orders() {
  const { orders } = useEats();
  const now = useNow(3000);
  const live = orders.filter((o) => progressAt(o.placedAt, now).status !== 'delivered');
  const past = orders.filter((o) => !live.includes(o));

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Orders" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {live.map((o) => {
          const r = restaurant(o.restaurantId)!;
          const p = progressAt(o.placedAt, now);
          return (
            <Link key={o.id} href={{ pathname: '/order/[id]', params: { id: o.id } }} asChild>
              <Pressable className="gap-item rounded-card bg-primary p-item active:opacity-90" accessibilityRole="button">
                <View className="flex-row items-center gap-item">
                  <View className="size-11 items-center justify-center rounded-full bg-primary-foreground">
                    <Icon as={BikeIcon} size={22} className="text-primary" />
                  </View>
                  <View className="min-w-0 flex-1 gap-line">
                    <Text className="font-semibold text-primary-foreground">{STEPS[p.step]!.label}</Text>
                    <Text variant="callout" className="text-primary-foreground/80">
                      {r.name} · about {p.minutesLeft} min
                    </Text>
                  </View>
                  <Icon as={ChevronRightIcon} size={20} className="text-primary-foreground" />
                </View>
                <View className="flex-row gap-1">
                  {STEPS.map((s, i) => (
                    <View key={s.status} className={i <= p.step ? 'h-1.5 flex-1 rounded-full bg-primary-foreground' : 'h-1.5 flex-1 rounded-full bg-primary-foreground/25'} />
                  ))}
                </View>
              </Pressable>
            </Link>
          );
        })}

        {past.length ? (
          <View className="gap-item">
            <Text variant="heading">Past orders</Text>
            <Panel>
              {past.map((o, i) => {
                const r = restaurant(o.restaurantId)!;
                return (
                  <View key={o.id} className={i > 0 ? 'gap-item border-t border-hairline border-border py-item' : 'gap-item py-item'}>
                    <Link href={{ pathname: '/order/[id]', params: { id: o.id } }} asChild>
                      <Pressable className="flex-row items-center gap-item active:opacity-70" accessibilityRole="button">
                        <Image source={IMG[r.image]} className="size-14 rounded-field bg-muted" />
                        <View className="min-w-0 flex-1 gap-line">
                          <Text className="font-semibold">{r.name}</Text>
                          <Text variant="callout" className="text-muted-foreground">
                            {new Date(o.placedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · {itemCount(o.lines)} items · {money(o.total)}
                          </Text>
                        </View>
                        <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
                      </Pressable>
                    </Link>
                    <View className="flex-row gap-group">
                      <Button
                        size="sm"
                        className="flex-1"
                        onPress={() => {
                          reorder(o);
                          router.push('/basket');
                        }}>
                        <Text>Order again</Text>
                      </Button>
                      {o.rating ? null : (
                        <Link href={{ pathname: '/rate/[id]', params: { id: o.id } }} asChild>
                          <Button size="sm" variant="secondary" className="flex-1">
                            <Text>Rate</Text>
                          </Button>
                        </Link>
                      )}
                    </View>
                  </View>
                );
              })}
            </Panel>
          </View>
        ) : null}

        {!orders.length ? (
          <View className="items-center gap-group py-section">
            <Icon as={ReceiptTextIcon} size={32} className="text-muted-foreground" />
            <Text className="font-medium">No orders yet</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
