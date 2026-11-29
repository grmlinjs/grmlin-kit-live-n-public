import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { BanknoteIcon, CheckIcon, ChevronRightIcon, CreditCardIcon, MapPinIcon, SmartphoneIcon, TicketPercentIcon, ZapIcon, ClockIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { etaText, money, PRIORITY_FEE, quote, TIPS } from '@/lib/eats/logic';
import { PAYMENTS, restaurant } from '@/lib/eats/sample';
import { placeOrder, setPayment, setSpeed, setTip, useEats, voucherOf } from '@/lib/eats/store';
import type { Payment, Speed } from '@/lib/eats/types';
import { cn } from '@/lib/utils';

const PAY_ICON: Record<Payment['kind'], typeof CreditCardIcon> = { apple: SmartphoneIcon, card: CreditCardIcon, cash: BanknoteIcon };

// UI only: no payment is taken. "Place order" saves a sample order.
export default function Checkout() {
  const s = useEats();
  const [placing, setPlacing] = React.useState(false);
  const r = s.basket.restaurantId ? restaurant(s.basket.restaurantId) : undefined;
  if (!r) return null;
  const address = s.addresses.find((a) => a.id === s.addressId) ?? s.addresses[0]!;
  const v = voucherOf(s);
  const q = quote({ lines: s.basket.lines, restaurant: r, speed: s.speed, tip: s.tip, voucher: v });

  const speeds: { value: Speed; title: string; detail: string; icon: typeof ZapIcon }[] = [
    { value: 'standard', title: 'Standard', detail: etaText(r), icon: ClockIcon },
    { value: 'priority', title: 'Priority', detail: `${etaText(r, 'priority')} · +${money(PRIORITY_FEE)}`, icon: ZapIcon },
  ];

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            disabled={placing}
            onPress={() => {
              setPlacing(true);
              // A short pause, as if a payment were going through.
              setTimeout(() => {
                const id = placeOrder();
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                if (id) {
                  router.dismissAll();
                  router.push({ pathname: '/order/[id]', params: { id } });
                }
              }, 900);
            }}>
            <Text>{placing ? 'Placing your order…' : `Place order · ${money(q.total)}`}</Text>
          </Button>
        </BottomBar>
      }>
      <Section title="Deliver to">
        <Link href="/addresses" asChild>
          <Pressable className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted" accessibilityRole="button">
            <Icon as={MapPinIcon} size={20} className="text-brand-text" />
            <View className="min-w-0 flex-1 gap-line">
              <Text className="font-medium">{address.label}</Text>
              <Text variant="callout" className="text-muted-foreground">
                {address.line}, {address.city}
              </Text>
            </View>
            <Text variant="callout" className="font-medium text-brand-text">
              Change
            </Text>
          </Pressable>
        </Link>
      </Section>

      <Section title="When">
        <Panel>
          {speeds.map((x, i) => (
            <Choice key={x.value} first={i === 0} on={s.speed === x.value} icon={x.icon} title={x.title} detail={x.detail} onPress={() => setSpeed(x.value)} />
          ))}
        </Panel>
      </Section>

      <Section title="Pay with">
        <Panel>
          {PAYMENTS.map((p, i) => (
            <Choice key={p.id} first={i === 0} on={s.paymentId === p.id} icon={PAY_ICON[p.kind]} title={p.label} detail={p.detail} onPress={() => setPayment(p.id)} />
          ))}
        </Panel>
        <Text variant="callout" className="text-muted-foreground">
          Sample checkout: no money is taken.
        </Text>
      </Section>

      <Section title="Tip your rider">
        <Chips options={TIPS.map((t) => ({ value: String(t), label: t ? money(t) : 'Not now' }))} value={String(s.tip)} onChange={(t) => setTip(Number(t))} />
        <Text variant="callout" className="text-muted-foreground">
          All of it goes to your rider.
        </Text>
      </Section>

      <Link href="/vouchers" asChild>
        <Pressable className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted" accessibilityRole="button">
          <Icon as={TicketPercentIcon} size={20} className="text-brand-text" />
          <Text className="min-w-0 flex-1 font-medium">{v ? `${v.code} · ${v.title}` : 'Add a voucher'}</Text>
          <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
        </Pressable>
      </Link>

      <Section title="Summary">
        <Panel>
          <DetailRow first label="Food" value={money(q.food)} />
          <DetailRow label="Delivery" value={money(q.delivery, { free: true })} />
          <DetailRow label="Service fee" value={money(q.service)} />
          {q.priority ? <DetailRow label="Priority" value={money(q.priority)} /> : null}
          {q.tip ? <DetailRow label="Rider tip" value={money(q.tip)} /> : null}
          {q.discount ? <DetailRow label={`Voucher ${v?.code}`} value={money(-q.discount)} /> : null}
          <DetailRow label="Total" value={money(q.total)} />
        </Panel>
      </Section>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-group">
      <Text variant="subheading">{title}</Text>
      {children}
    </View>
  );
}

function Choice({ on, first, icon, title, detail, onPress }: { on: boolean; first: boolean; icon: typeof ZapIcon; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      className={cn('min-h-[64px] flex-row items-center gap-item py-3 active:opacity-70', !first && 'border-t border-hairline border-border')}>
      <Icon as={icon} size={20} className="text-muted-foreground" />
      <View className="min-w-0 flex-1 gap-line">
        <Text className="font-medium">{title}</Text>
        <Text variant="callout" className="text-muted-foreground">
          {detail}
        </Text>
      </View>
      <View className={cn('size-6 items-center justify-center rounded-full border-2', on ? 'border-primary bg-primary' : 'border-border')}>
        {on ? <Icon as={CheckIcon} size={14} className="text-primary-foreground" /> : null}
      </View>
    </Pressable>
  );
}
