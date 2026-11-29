import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { Sheet } from '@/components/app/sheet';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { subtotal, voucherProblem } from '@/lib/eats/logic';
import { VOUCHERS } from '@/lib/eats/sample';
import { setVoucher, useEats } from '@/lib/eats/store';
import { cn } from '@/lib/utils';

export default function Vouchers() {
  const { voucher, basket } = useEats();
  const food = subtotal(basket.lines);
  return (
    <Sheet title="Vouchers" description="One per order.">
      <Panel>
        {VOUCHERS.map((v, i) => {
          const on = voucher === v.code;
          const problem = basket.lines.length ? voucherProblem(v, food) : null;
          return (
            <Pressable
              key={v.code}
              onPress={() => {
                Haptics.selectionAsync();
                setVoucher(on ? null : v.code);
                router.back();
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              className={cn('min-h-[64px] flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
              <View className="min-w-0 flex-1 gap-line">
                <Text className="font-medium">
                  {v.title} · {v.code}
                </Text>
                <Text variant="callout" className={problem ? 'text-warning' : 'text-muted-foreground'}>
                  {problem ?? v.detail}
                </Text>
              </View>
              {on ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
            </Pressable>
          );
        })}
      </Panel>
    </Sheet>
  );
}
