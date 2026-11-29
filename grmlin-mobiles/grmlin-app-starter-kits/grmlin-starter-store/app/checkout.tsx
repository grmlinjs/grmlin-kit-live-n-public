import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { CheckIcon, CreditCardIcon, MapPinIcon, PlusIcon, SmartphoneIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/shoes/images';
import { money, SHIPPING, shippingCost, sizeLabel, totals } from '@/lib/shoes/logic';
import { CARDS, product } from '@/lib/shoes/sample';
import { placeOrder, setAddress, setCard, setShipping, useShoes } from '@/lib/shoes/store';
import type { Shipping } from '@/lib/shoes/types';
import { cn } from '@/lib/utils';

const STEPS = ['Delivery', 'Payment', 'Review'];

// Three steps on one screen. UI only: no money is taken.
export default function Checkout() {
  const s = useShoes();
  const [step, setStep] = React.useState(0);
  const [placing, setPlacing] = React.useState(false);
  const t = totals(s.bag, s.shipping);
  const address = s.addresses.find((a) => a.id === s.addressId) ?? s.addresses[0]!;
  const card = CARDS.find((c) => c.id === s.cardId) ?? CARDS[0]!;

  const next = () => {
    if (step < 2) return setStep(step + 1);
    setPlacing(true);
    setTimeout(() => {
      const id = placeOrder();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (id) {
        router.dismissAll();
        router.push({ pathname: '/order/[id]', params: { id, thanks: '1' } });
      }
    }, 900);
  };

  return (
    <Screen
      footer={
        <BottomBar>
          <View className="flex-row gap-item">
            {step > 0 ? (
              <Button variant="secondary" size="lg" onPress={() => setStep(step - 1)} disabled={placing}>
                <Text>Back</Text>
              </Button>
            ) : null}
            <Button size="lg" className="flex-1" onPress={next} disabled={placing || !s.bag.length}>
              <Text>{step === 0 ? 'Continue to payment' : step === 1 ? 'Review order' : placing ? 'Placing order…' : `Pay ${money(t.total)}`}</Text>
            </Button>
          </View>
        </BottomBar>
      }>
      {/* Where you are. */}
      <View className="flex-row gap-group">
        {STEPS.map((label, i) => (
          <Pressable key={label} disabled={i > step} onPress={() => setStep(i)} className="flex-1 gap-group" accessibilityRole="tab" accessibilityState={{ selected: i === step }}>
            <View className={cn('h-1.5 rounded-full', i <= step ? 'bg-primary' : 'bg-muted')} />
            <Text variant="caption" className={cn(i === step ? 'font-semibold' : 'text-muted-foreground')}>
              {i + 1}. {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {step === 0 ? (
        <>
          <Section title="Deliver to">
            <Panel>
              {s.addresses.map((a, i) => (
                <Choice key={a.id} first={i === 0} on={a.id === s.addressId} onPress={() => setAddress(a.id)} icon={MapPinIcon} title={a.name} detail={`${a.line}, ${a.city} ${a.postcode}`} />
              ))}
            </Panel>
            <Link href="/address-new" asChild>
              <Pressable className="h-11 flex-row items-center gap-group self-start active:opacity-70" accessibilityRole="button">
                <Icon as={PlusIcon} size={18} className="text-brand-text" />
                <Text className="font-medium text-brand-text">Add an address</Text>
              </Pressable>
            </Link>
          </Section>
          <Section title="Delivery">
            <Panel>
              {(Object.keys(SHIPPING) as Shipping[]).map((k, i) => {
                const cost = shippingCost(t.subtotal, k);
                return <Choice key={k} first={i === 0} on={s.shipping === k} onPress={() => setShipping(k)} title={`${SHIPPING[k].label} · ${cost ? money(cost) : 'Free'}`} detail={SHIPPING[k].detail} />;
              })}
            </Panel>
          </Section>
        </>
      ) : null}

      {step === 1 ? (
        <Section title="Pay with">
          <Panel>
            <Choice first on={s.cardId === 'apple'} onPress={() => setCard('apple')} icon={SmartphoneIcon} title="Apple Pay" detail="Pay on your phone" />
            {CARDS.map((c) => (
              <Choice key={c.id} first={false} on={c.id === s.cardId} onPress={() => setCard(c.id)} icon={CreditCardIcon} title={`${c.label} ending ${c.last4}`} detail={`Expires ${c.expiry}`} />
            ))}
          </Panel>
          <Text variant="callout" className="text-muted-foreground">
            Sample checkout: no money is taken. A real shop uses its payment provider here.
          </Text>
        </Section>
      ) : null}

      {step === 2 ? (
        <>
          <Section title={`Your bag (${s.bag.length})`}>
            <Panel>
              {s.bag.map((l, i) => {
                const p = product(l.productId)!;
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
          </Section>
          <Section title="Details">
            <Panel>
              <DetailRow first label="Deliver to" value={`${address.line}, ${address.postcode}`} />
              <DetailRow label="Delivery" value={SHIPPING[s.shipping].label} />
              <DetailRow label="Pay with" value={s.cardId === 'apple' ? 'Apple Pay' : `${card.label} •• ${card.last4}`} />
            </Panel>
          </Section>
          <Section title="Total">
            <Panel>
              <DetailRow first label="Subtotal" value={money(t.subtotal)} />
              <DetailRow label="Delivery" value={t.shipping ? money(t.shipping) : 'Free'} />
              <DetailRow label="Total" value={money(t.total)} />
            </Panel>
          </Section>
        </>
      ) : null}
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

function Choice({ on, first, icon, title, detail, onPress }: { on: boolean; first: boolean; icon?: typeof MapPinIcon; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      className={cn('min-h-[64px] flex-row items-center gap-item py-3 active:opacity-70', !first && 'border-t border-hairline border-border')}>
      {icon ? <Icon as={icon} size={20} className="text-muted-foreground" /> : null}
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
