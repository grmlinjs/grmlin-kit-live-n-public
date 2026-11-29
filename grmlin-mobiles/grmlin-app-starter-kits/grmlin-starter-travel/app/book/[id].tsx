import * as Haptics from 'expo-haptics';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, CreditCardIcon, SmartphoneIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { Rating } from '@/components/stays/cards';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { guestLabel, money, nightsBetween, quote, rangeLabel } from '@/lib/stays/logic';
import { stay } from '@/lib/stays/sample';
import { book, useStays } from '@/lib/stays/store';
import { cn } from '@/lib/utils';

const PAY = [
  { id: 'apple', label: 'Apple Pay', icon: SmartphoneIcon },
  { id: 'card', label: 'Visa ending 4242', icon: CreditCardIcon },
];

// Confirm and pay. UI only: no money is taken.
export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { checkIn, checkOut, guests } = useStays();
  const [pay, setPay] = React.useState('apple');
  const [busy, setBusy] = React.useState(false);
  const s = stay(id);
  if (!s || !checkIn || !checkOut) return null;
  const q = quote(s, nightsBetween(checkIn, checkOut));

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            disabled={busy}
            onPress={() => {
              setBusy(true);
              setTimeout(() => {
                const b = book(s.id);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                if (b) {
                  router.dismissAll();
                  router.push({ pathname: '/trip/[id]', params: { id: b, booked: '1' } });
                }
              }, 900);
            }}>
            <Text>{busy ? 'Booking…' : `Confirm and pay ${money(q.total)}`}</Text>
          </Button>
        </BottomBar>
      }>
      <View className="flex-row items-center gap-item">
        <Image source={IMG[s.images[0]]} className="size-24 rounded-card bg-muted" />
        <View className="min-w-0 flex-1 gap-line">
          <Text className="font-semibold">{s.title}</Text>
          <Text variant="callout" className="text-muted-foreground">
            {s.place}
          </Text>
          <Rating value={s.rating} count={s.reviewCount} />
        </View>
      </View>

      <View className="gap-group">
        <Text variant="subheading">Your trip</Text>
        <Panel>
          <EditRow first label="Dates" value={rangeLabel(checkIn, checkOut)} href={{ pathname: '/dates', params: { stay: s.id } }} />
          <EditRow label="Guests" value={guestLabel(guests)} href={{ pathname: '/guests', params: { stay: s.id } }} />
        </Panel>
      </View>

      <View className="gap-group">
        <Text variant="subheading">Price</Text>
        <Panel>
          <DetailRow first label={`${money(s.price)} × ${q.nights} ${q.nights === 1 ? 'night' : 'nights'}`} value={money(q.stayCost)} />
          {q.discount ? <DetailRow label="Week-long discount" value={`−${money(q.discount)}`} /> : null}
          <DetailRow label="Cleaning" value={money(q.cleaning)} />
          <DetailRow label="Service fee" value={money(q.service)} />
          <DetailRow label="Total (GBP)" value={money(q.total)} />
        </Panel>
      </View>

      <View className="gap-group">
        <Text variant="subheading">Pay with</Text>
        <Panel>
          {PAY.map((p, i) => (
            <Pressable
              key={p.id}
              onPress={() => {
                Haptics.selectionAsync();
                setPay(p.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: pay === p.id }}
              className={cn('min-h-14 flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
              <Icon as={p.icon} size={20} className="text-muted-foreground" />
              <Text className="min-w-0 flex-1">{p.label}</Text>
              <View className={cn('size-6 items-center justify-center rounded-full border-2', pay === p.id ? 'border-primary bg-primary' : 'border-border')}>
                {pay === p.id ? <Icon as={CheckIcon} size={14} className="text-primary-foreground" /> : null}
              </View>
            </Pressable>
          ))}
        </Panel>
        <Text variant="callout" className="text-muted-foreground">
          Sample booking: no money is taken. Free cancellation up to 5 days before check-in.
        </Text>
      </View>
    </Screen>
  );
}

function EditRow({ label, value, href, first }: { label: string; value: string; href: React.ComponentProps<typeof Link>['href']; first?: boolean }) {
  return (
    <View className={cn('min-h-14 flex-row items-center gap-item py-3', !first && 'border-t border-hairline border-border')}>
      <View className="min-w-0 flex-1 gap-line">
        <Text className="font-medium">{label}</Text>
        <Text variant="callout" className="text-muted-foreground">
          {value}
        </Text>
      </View>
      <Link href={href} asChild>
        <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel={`Change ${label.toLowerCase()}`}>
          <Text className="font-semibold underline">Edit</Text>
        </Pressable>
      </Link>
    </View>
  );
}
