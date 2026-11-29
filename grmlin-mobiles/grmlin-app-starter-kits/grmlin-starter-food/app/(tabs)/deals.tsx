import * as Haptics from 'expo-haptics';
import { CheckIcon, TicketPercentIcon } from 'lucide-react-native';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { RestaurantCard } from '@/components/eats/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { RESTAURANTS, VOUCHERS } from '@/lib/eats/sample';
import { setVoucher, useEats } from '@/lib/eats/store';
import { cn } from '@/lib/utils';

export default function Deals() {
  const { voucher } = useEats();
  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Deals" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {/* Grmlin's banner: dark, green, the mark. */}
        <View className="flex-row items-center gap-item overflow-hidden rounded-card bg-foreground p-item">
          <View className="min-w-0 flex-1 gap-group">
            <Text variant="caption" className="font-semibold text-primary">
              THIS WEEKEND
            </Text>
            <Text variant="heading" className="text-background">
              Free delivery on everything over £15
            </Text>
            <Text variant="callout" className="text-background/70">
              Use FREEDEL at checkout.
            </Text>
          </View>
          <Image source={require('@/assets/brand/logo-mark.png')} style={{ width: 64, height: 64 }} resizeMode="contain" />
        </View>

        <View className="gap-item">
          <View className="gap-line">
            <Text variant="heading">Your vouchers</Text>
            <Text variant="callout" className="text-muted-foreground">
              Tap one to use it on your next order.
            </Text>
          </View>
          {VOUCHERS.map((v) => {
            const on = voucher === v.code;
            return (
              <Pressable
                key={v.code}
                onPress={() => {
                  Haptics.selectionAsync();
                  setVoucher(on ? null : v.code);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                className={cn('flex-row items-center gap-item rounded-card border bg-card p-item active:opacity-80', on ? 'border-primary' : 'border-hairline border-border')}>
                <View className="size-12 items-center justify-center rounded-full bg-primary/15">
                  <Icon as={TicketPercentIcon} size={22} className="text-brand-text" />
                </View>
                <View className="min-w-0 flex-1 gap-line">
                  <Text className="font-semibold">{v.title}</Text>
                  <Text variant="callout" className="text-muted-foreground">
                    {v.detail} · {v.code}
                  </Text>
                </View>
                {on ? (
                  <View className="h-8 flex-row items-center gap-1 rounded-full bg-primary px-3">
                    <Icon as={CheckIcon} size={14} className="text-primary-foreground" />
                    <Text variant="caption" className="font-semibold text-primary-foreground">
                      In use
                    </Text>
                  </View>
                ) : (
                  <Text variant="callout" className="font-medium text-brand-text">
                    Use
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        <View className="gap-section">
          <Text variant="heading">Deals near you</Text>
          {RESTAURANTS.filter((r) => r.deal).map((r) => (
            <RestaurantCard key={r.id} r={r} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
