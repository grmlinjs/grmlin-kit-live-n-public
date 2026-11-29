import { useLocalSearchParams } from 'expo-router';
import { CheckIcon, PartyPopperIcon } from 'lucide-react-native';
import { Image, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { money, ORDER_STEPS, orderStatus, SHIPPING, shortDate, sizeLabel } from '@/lib/shoes/logic';
import { CARDS, product } from '@/lib/shoes/sample';
import { useShoes } from '@/lib/shoes/store';
import { useNow } from '@/lib/shoes/use-now';
import { cn } from '@/lib/utils';

export default function OrderPage() {
  const { id, thanks } = useLocalSearchParams<{ id: string; thanks?: string }>();
  const { orders, addresses } = useShoes();
  const now = useNow(60_000);
  const o = orders.find((x) => x.id === id);
  if (!o) return null;
  const st = orderStatus(o.placedAt, o.shipping, now);
  const address = addresses.find((a) => a.id === o.addressId);
  const card = CARDS.find((c) => c.id === o.cardId);

  return (
    <Screen>
      {thanks ? (
        <View className="items-center gap-item rounded-card bg-primary/15 px-item py-section">
          <View className="size-14 items-center justify-center rounded-full bg-primary">
            <Icon as={PartyPopperIcon} size={26} className="text-primary-foreground" />
          </View>
          <Text variant="title" className="text-center">
            Thank you!
          </Text>
          <Text className="text-center text-muted-foreground">Your order {o.number} is in. We&apos;ll tell you when it ships.</Text>
        </View>
      ) : null}

      <View className="gap-line">
        <Text variant="caption" className="font-medium text-muted-foreground">
          ORDER {o.number}
        </Text>
        <Text variant="heading">{st.status === 'delivered' ? `Delivered ${shortDate(st.due)}` : `Arriving ${shortDate(st.due)}`}</Text>
      </View>

      {/* Where it's up to. */}
      <View>
        {ORDER_STEPS.map((s, i) => {
          const reached = i <= st.step;
          return (
            <View key={s.status} className="flex-row gap-item">
              <View className="items-center">
                <View className={cn('size-7 items-center justify-center rounded-full', reached ? 'bg-primary' : 'bg-muted')}>
                  {reached ? <Icon as={CheckIcon} size={14} className="text-primary-foreground" /> : null}
                </View>
                {i < ORDER_STEPS.length - 1 ? <View className={cn('w-0.5 flex-1', i < st.step ? 'bg-primary' : 'bg-muted')} style={{ minHeight: 18 }} /> : null}
              </View>
              <View className="min-w-0 flex-1 flex-row justify-between pb-item">
                <Text className={cn(i === st.step ? 'font-semibold' : !reached && 'text-muted-foreground')}>{s.label}</Text>
                <Text variant="callout" className="text-muted-foreground">
                  {shortDate(new Date(new Date(o.placedAt).getTime() + s.day(o.shipping) * 86_400_000))}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View className="gap-group">
        <Text variant="subheading">Items</Text>
        <Panel>
          {o.lines.map((l, i) => {
            const p = product(l.productId);
            if (!p) return null;
            return (
              <View key={l.key} className={cn('flex-row items-center gap-item py-3', i > 0 && 'border-t border-hairline border-border')}>
                <Image source={IMG[p.images[0]]} className="size-14 rounded-field bg-muted" />
                <View className="min-w-0 flex-1 gap-line">
                  <Text numberOfLines={1} className="font-medium">
                    {p.name}
                  </Text>
                  <Text variant="caption" className="text-muted-foreground">
                    {sizeLabel(l.size)} · Qty {l.qty}
                  </Text>
                </View>
                <Text className="font-medium">{money(p.price * l.qty)}</Text>
              </View>
            );
          })}
        </Panel>
      </View>

      <Panel>
        <DetailRow first label="Placed" value={shortDate(o.placedAt)} />
        <DetailRow label="Delivery" value={SHIPPING[o.shipping].label} />
        {address ? <DetailRow label="To" value={`${address.line}, ${address.postcode}`} /> : null}
        <DetailRow label="Paid with" value={card ? `${card.label} •• ${card.last4}` : 'Apple Pay'} />
        <DetailRow label="Total" value={money(o.total)} />
      </Panel>
    </Screen>
  );
}
