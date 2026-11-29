import { Link, router } from 'expo-router';
import { PlusIcon, ShoppingBagIcon, TicketPercentIcon, ChevronRightIcon } from 'lucide-react-native';
import { Alert, Image, Pressable, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { Stepper } from '@/components/eats/stepper';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { deliveryLine, lineDetail, linePrice, money, quote, voucherProblem } from '@/lib/eats/logic';
import { dish, restaurant } from '@/lib/eats/sample';
import { clearBasket, setLineQty, useEats, voucherOf } from '@/lib/eats/store';
import { cn } from '@/lib/utils';

export default function Basket() {
  const s = useEats();
  const r = s.basket.restaurantId ? restaurant(s.basket.restaurantId) : undefined;

  if (!r || !s.basket.lines.length)
    return (
      <Screen scroll={false} className="items-center justify-center gap-item">
        <View className="size-16 items-center justify-center rounded-full bg-muted">
          <Icon as={ShoppingBagIcon} size={28} className="text-muted-foreground" />
        </View>
        <Text variant="heading">Your basket is empty</Text>
        <Text className="text-center text-muted-foreground">Find something good and it&apos;ll wait here.</Text>
        <Button variant="secondary" onPress={() => router.dismissTo('/')}>
          <Text>Browse restaurants</Text>
        </Button>
      </Screen>
    );

  const v = voucherOf(s);
  const q = quote({ lines: s.basket.lines, restaurant: r, speed: 'standard', tip: 0, voucher: v });
  const problem = v ? voucherProblem(v, q.food) : null;

  return (
    <Screen
      footer={
        <BottomBar>
          <Button size="lg" onPress={() => router.push('/checkout')}>
            <Text>Go to checkout · {money(q.total)}</Text>
          </Button>
        </BottomBar>
      }>
      <Link href={{ pathname: '/restaurant/[id]', params: { id: r.id } }} asChild>
        <Pressable className="flex-row items-center gap-item active:opacity-70" accessibilityRole="button">
          <Image source={IMG[r.image]} className="size-12 rounded-full bg-muted" />
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="subheading">{r.name}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {deliveryLine(r)}
            </Text>
          </View>
        </Pressable>
      </Link>

      <View className="gap-group">
        <Panel>
          {s.basket.lines.map((l, i) => {
            const d = dish(l.dishId);
            if (!d) return null;
            const detail = lineDetail(l);
            return (
              <View key={l.key} className={cn('flex-row items-center gap-item py-3', i > 0 && 'border-t border-hairline border-border')}>
                <Image source={IMG[d.image]} className="size-14 rounded-field bg-muted" />
                <View className="min-w-0 flex-1 gap-line">
                  <Text numberOfLines={1} className="font-medium">
                    {d.name}
                  </Text>
                  {detail ? (
                    <Text variant="caption" numberOfLines={2} className="text-muted-foreground">
                      {detail}
                    </Text>
                  ) : null}
                  <Text variant="callout" className="font-semibold">
                    {money(linePrice(l))}
                  </Text>
                </View>
                <Stepper value={l.qty} onChange={(n) => setLineQty(l.key, n)} min={0} max={20} label={d.name} size="sm" />
              </View>
            );
          })}
        </Panel>
        <Link href={{ pathname: '/restaurant/[id]', params: { id: r.id } }} asChild>
          <Pressable className="h-11 flex-row items-center gap-group self-start active:opacity-70" accessibilityRole="button">
            <Icon as={PlusIcon} size={18} className="text-brand-text" />
            <Text className="font-medium text-brand-text">Add more</Text>
          </Pressable>
        </Link>
      </View>

      <Link href="/vouchers" asChild>
        <Pressable className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted" accessibilityRole="button">
          <Icon as={TicketPercentIcon} size={20} className="text-brand-text" />
          <View className="min-w-0 flex-1 gap-line">
            <Text className="font-medium">{v ? v.code : 'Add a voucher'}</Text>
            <Text variant="callout" className={problem ? 'text-warning' : 'text-muted-foreground'}>
              {v ? (problem ?? v.title) : 'Codes and offers'}
            </Text>
          </View>
          <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
        </Pressable>
      </Link>

      <View className="gap-group">
        <Text variant="subheading">Summary</Text>
        <Panel>
          <DetailRow first label="Food" value={money(q.food)} />
          <DetailRow label="Delivery" value={money(q.delivery, { free: true })} />
          <DetailRow label="Service fee" value={money(q.service)} />
          {q.discount ? <DetailRow label={`Voucher ${v?.code}`} value={money(-q.discount)} /> : null}
          <DetailRow label="Total" value={money(q.total)} />
        </Panel>
        <Text variant="callout" className="text-muted-foreground">
          Tip and faster delivery are at checkout.
        </Text>
      </View>

      <Pressable
        onPress={() =>
          Alert.alert('Empty your basket?', undefined, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Empty', style: 'destructive', onPress: clearBasket },
          ])
        }
        className="h-11 items-center justify-center self-center active:opacity-70"
        accessibilityRole="button">
        <Text className="text-destructive">Empty basket</Text>
      </Pressable>
    </Screen>
  );
}
