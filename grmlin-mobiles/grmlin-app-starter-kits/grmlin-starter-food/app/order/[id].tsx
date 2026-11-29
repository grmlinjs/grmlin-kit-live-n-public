import { Link, router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, MessageCircleIcon, PhoneIcon, StarIcon } from 'lucide-react-native';
import { Alert, Pressable, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { TrackMap } from '@/components/eats/track-map';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { lineDetail, money, progressAt, STEPS } from '@/lib/eats/logic';
import { dish, restaurant, RIDER } from '@/lib/eats/sample';
import { reorder, useEats } from '@/lib/eats/store';
import { useNow } from '@/lib/eats/use-now';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

// One order: live while it's coming, a receipt once it's here.
export default function OrderPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, addresses } = useEats();
  const now = useNow(1000);
  const { colors } = useColorScheme();
  const o = orders.find((x) => x.id === id);
  const r = o ? restaurant(o.restaurantId) : undefined;
  if (!o || !r) return null;
  const p = progressAt(o.placedAt, now);
  const done = p.status === 'delivered';
  const address = addresses.find((a) => a.id === o.addressId);

  return (
    <Screen>
      <View className="gap-line">
        <Text variant="caption" className="font-medium text-brand-text">
          {r.name.toUpperCase()}
        </Text>
        <Text variant="display">{done ? 'Delivered' : `${p.minutesLeft} min`}</Text>
        <Text className="text-muted-foreground">{done ? `${new Date(o.placedAt).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}` : STEPS[p.step]!.detail}</Text>
      </View>

      {!done ? <TrackMap ride={p.ride} /> : null}

      {/* Where it's up to. */}
      {!done ? (
        <View>
          {STEPS.map((s, i) => {
            const reached = i <= p.step;
            const last = i === STEPS.length - 1;
            return (
              <View key={s.status} className="flex-row gap-item">
                <View className="items-center">
                  <View className={cn('size-7 items-center justify-center rounded-full', reached ? 'bg-primary' : 'bg-muted')}>
                    {reached ? <Icon as={CheckIcon} size={14} className="text-primary-foreground" /> : null}
                  </View>
                  {!last ? <View className={cn('w-0.5 flex-1', i < p.step ? 'bg-primary' : 'bg-muted')} style={{ minHeight: 20 }} /> : null}
                </View>
                <View className="min-w-0 flex-1 gap-line pb-item">
                  <Text className={cn(i === p.step ? 'font-semibold' : reached ? '' : 'text-muted-foreground')}>{s.label}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* The rider, once on the way. Message and call are UI only. */}
      {p.status === 'on-the-way' ? (
        <Panel className="flex-row items-center gap-item py-item">
          <View className="size-12 items-center justify-center rounded-full bg-primary">
            <Text variant="subheading" className="text-primary-foreground">
              {RIDER.name[0]}
            </Text>
          </View>
          <View className="min-w-0 flex-1 gap-line">
            <Text className="font-semibold">{RIDER.name} is on the way</Text>
            <Text variant="callout" className="text-muted-foreground">
              {RIDER.vehicle} · ★ {RIDER.rating}
            </Text>
          </View>
          {[
            { icon: MessageCircleIcon, label: `Message ${RIDER.name}` },
            { icon: PhoneIcon, label: `Call ${RIDER.name}` },
          ].map((b) => (
            <Pressable
              key={b.label}
              onPress={() => Alert.alert(b.label, 'In a real app this opens a chat or a masked phone call with the rider.')}
              accessibilityRole="button"
              accessibilityLabel={b.label}
              className="size-11 items-center justify-center rounded-full bg-muted active:opacity-70">
              <Icon as={b.icon} size={20} className="text-foreground" />
            </Pressable>
          ))}
        </Panel>
      ) : null}

      {done ? (
        <View className="flex-row gap-item">
          {o.rating ? (
            <Panel className="flex-1 flex-row items-center justify-center gap-1 py-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon key={n} as={StarIcon} size={18} className={n <= o.rating! ? 'text-warning' : 'text-muted-foreground'} fill={n <= o.rating! ? colors.warning : 'none'} />
              ))}
            </Panel>
          ) : (
            <Link href={{ pathname: '/rate/[id]', params: { id: o.id } }} asChild>
              <Button variant="secondary" className="flex-1">
                <Text>Rate order</Text>
              </Button>
            </Link>
          )}
          <Button
            className="flex-1"
            onPress={() => {
              reorder(o);
              router.push('/basket');
            }}>
            <Text>Order again</Text>
          </Button>
        </View>
      ) : null}

      <View className="gap-group">
        <Text variant="subheading">Your order</Text>
        <Panel>
          {o.lines.map((l, i) => {
            const d = dish(l.dishId);
            const detail = lineDetail(l);
            return (
              <View key={l.key} className={cn('flex-row gap-item py-3', i > 0 && 'border-t border-hairline border-border')}>
                <Text className="font-semibold text-brand-text">{l.qty}×</Text>
                <View className="min-w-0 flex-1 gap-line">
                  <Text>{d?.name}</Text>
                  {detail ? (
                    <Text variant="caption" className="text-muted-foreground">
                      {detail}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
          <DetailRow label="Paid" value={money(o.total)} />
          {address ? <DetailRow label="To" value={`${address.label}, ${address.line}`} /> : null}
        </Panel>
      </View>
    </Screen>
  );
}
