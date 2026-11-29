import { Link, router } from 'expo-router';
import { ShoppingBagIcon, TruckIcon } from 'lucide-react-native';
import { Alert, Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabHeader } from '@/components/app/bits';
import { useTabBarSpace } from '@/components/shoes/cards';
import { Stepper } from '@/components/shoes/stepper';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { bagCount, FREE_DELIVERY_FROM, money, sizeLabel, totals } from '@/lib/shoes/logic';
import { product } from '@/lib/shoes/sample';
import { changeQty, clearBag, useShoes } from '@/lib/shoes/store';
import { cn } from '@/lib/utils';

export default function Bag() {
  const { bag } = useShoes();
  const insets = useSafeAreaInsets();
  const space = useTabBarSpace();
  const t = totals(bag);

  if (!bag.length)
    return (
      <View className="flex-1 bg-background">
        <TabHeader title="Bag" />
        <View className="flex-1 items-center justify-center gap-item px-screen" style={{ paddingBottom: space }}>
          <View className="size-16 items-center justify-center rounded-full bg-muted">
            <Icon as={ShoppingBagIcon} size={28} className="text-muted-foreground" />
          </View>
          <Text variant="heading">Your bag is empty</Text>
          <Text className="text-center text-muted-foreground">Find a pair you love and it&apos;ll wait here.</Text>
          <Button variant="secondary" onPress={() => router.navigate('/shop')}>
            <Text>Go to the shop</Text>
          </Button>
        </View>
      </View>
    );

  return (
    <View className="flex-1 bg-background">
      <TabHeader
        title="Bag"
        right={
          <Pressable
            onPress={() =>
              Alert.alert('Empty your bag?', undefined, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Empty', style: 'destructive', onPress: clearBag },
              ])
            }
            hitSlop={8}
            accessibilityRole="button"
            className="h-10 justify-center px-2">
            <Text variant="callout" className="text-destructive">
              Clear
            </Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-item px-screen" contentContainerStyle={{ paddingBottom: space + 220 }}>
        {/* How far to free delivery. */}
        <View className="gap-group rounded-card bg-muted p-item">
          <View className="flex-row items-center gap-group">
            <Icon as={TruckIcon} size={18} className={t.toFree ? 'text-muted-foreground' : 'text-brand-text'} />
            <Text variant="callout" className="font-medium">
              {t.toFree ? `${money(t.toFree)} away from free delivery` : 'You get free delivery'}
            </Text>
          </View>
          <View className="h-1.5 overflow-hidden rounded-full bg-background">
            <View className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (t.subtotal / FREE_DELIVERY_FROM) * 100)}%` }} />
          </View>
        </View>

        {bag.map((l, i) => {
          const p = product(l.productId);
          if (!p) return null;
          return (
            <View key={l.key} className={cn('flex-row gap-item pt-item', i > 0 && 'border-t border-hairline border-border')}>
              <Link href={{ pathname: '/product/[id]', params: { id: p.id } }} asChild>
                <Pressable accessibilityRole="button" accessibilityLabel={p.name}>
                  <Image source={IMG[p.images[0]]} className="rounded-card bg-muted" style={{ width: 96, height: 96 }} />
                </Pressable>
              </Link>
              <View className="min-w-0 flex-1 justify-between gap-group pb-item">
                <View className="gap-line">
                  <View className="flex-row items-start justify-between gap-group">
                    <Text numberOfLines={1} className="min-w-0 flex-1 font-semibold">
                      {p.name}
                    </Text>
                    <Text className="font-semibold">{money(p.price * l.qty)}</Text>
                  </View>
                  <Text variant="callout" className="text-muted-foreground">
                    {sizeLabel(l.size)} · {p.colour}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <Stepper value={l.qty} onChange={(n) => changeQty(l.key, n)} min={0} max={5} label={p.name} size="sm" />
                  <Pressable onPress={() => changeQty(l.key, 0)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`}>
                    <Text variant="callout" className="text-muted-foreground underline">
                      Remove
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* The totals, floating above the tab bar. */}
      <View className="absolute inset-x-0 px-item" style={{ bottom: Math.max(insets.bottom, 12) + 64 + 12 }}>
        <View className="gap-group rounded-card border border-hairline border-border bg-card p-item" style={{ shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
          <Row label={`Subtotal (${bagCount(bag)} ${bagCount(bag) === 1 ? 'item' : 'items'})`} value={money(t.subtotal)} />
          <Row label="Delivery" value={t.shipping ? money(t.shipping) : 'Free'} />
          {t.savings ? <Row label="You save" value={money(t.savings)} green /> : null}
          <View className="flex-row items-center justify-between border-t border-hairline border-border pt-group">
            <Text variant="subheading">Total</Text>
            <Text variant="subheading">{money(t.total)}</Text>
          </View>
          <Button size="lg" onPress={() => router.push('/checkout')}>
            <Text>Checkout</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}

function Row({ label, value, green }: { label: string; value: string; green?: boolean }) {
  return (
    <View className="flex-row justify-between">
      <Text variant="callout" className="text-muted-foreground">
        {label}
      </Text>
      <Text variant="callout" className={cn('font-medium', green && 'text-brand-text')}>
        {value}
      </Text>
    </View>
  );
}
