import { Link } from 'expo-router';
import { ChevronRightIcon, PackageIcon } from 'lucide-react-native';
import { Image, Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { bagCount, money, ORDER_STEPS, orderStatus, shortDate } from '@/lib/shoes/logic';
import { product } from '@/lib/shoes/sample';
import { useShoes } from '@/lib/shoes/store';
import { useNow } from '@/lib/shoes/use-now';
import { cn } from '@/lib/utils';

export default function Orders() {
  const { orders } = useShoes();
  const now = useNow(60_000);
  if (!orders.length)
    return (
      <Screen scroll={false} className="items-center justify-center gap-group">
        <Icon as={PackageIcon} size={32} className="text-muted-foreground" />
        <Text className="font-medium">No orders yet</Text>
      </Screen>
    );
  return (
    <Screen>
      <Panel>
        {orders.map((o, i) => {
          const st = orderStatus(o.placedAt, o.shipping, now);
          const first = product(o.lines[0]!.productId);
          return (
            <Link key={o.id} href={{ pathname: '/order/[id]', params: { id: o.id } }} asChild>
              <Pressable className={cn('flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')} accessibilityRole="button">
                {first ? <Image source={IMG[first.images[0]]} className="size-16 rounded-field bg-muted" /> : null}
                <View className="min-w-0 flex-1 gap-line">
                  <Text className="font-semibold">{ORDER_STEPS[st.step]!.label}</Text>
                  <Text variant="callout" className="text-muted-foreground">
                    {o.number} · {shortDate(o.placedAt)}
                  </Text>
                  <Text variant="callout" className="text-muted-foreground">
                    {bagCount(o.lines)} {bagCount(o.lines) === 1 ? 'item' : 'items'} · {money(o.total)}
                  </Text>
                </View>
                <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
              </Pressable>
            </Link>
          );
        })}
      </Panel>
    </Screen>
  );
}
