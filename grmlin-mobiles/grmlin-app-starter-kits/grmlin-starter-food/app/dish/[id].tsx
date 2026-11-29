import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { tryAdd } from '@/components/eats/add';
import { Stepper } from '@/components/eats/stepper';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { money, unitPrice } from '@/lib/eats/logic';
import { dish as dishById } from '@/lib/eats/sample';
import { useEats } from '@/lib/eats/store';
import type { Choice } from '@/lib/eats/types';
import { cn } from '@/lib/utils';

// A dish: pick a size, add extras, leave a note, choose how many.
export default function DishPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { basket } = useEats();
  const d = dishById(id);
  const [sizeId, setSizeId] = React.useState(d?.sizes?.[0]?.id);
  const [extras, setExtras] = React.useState<string[]>([]);
  const [note, setNote] = React.useState('');
  const [qty, setQty] = React.useState(1);
  if (!d) return null;
  const total = unitPrice(d, sizeId, extras) * qty;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerClassName="gap-section pb-section" keyboardShouldPersistTaps="handled">
        <Image source={IMG[d.image]} className="w-full bg-muted" style={{ aspectRatio: 4 / 3 }} resizeMode="cover" />
        <View className="gap-group px-screen">
          <Text variant="title">{d.name}</Text>
          <Text className="text-muted-foreground">{d.description}</Text>
          <Text variant="subheading">{money(d.price)}</Text>
        </View>

        {d.sizes ? (
          <Group title="Size" hint="Pick one">
            {d.sizes.map((s, i) => (
              <Option key={s.id} choice={s} first={i === 0} on={sizeId === s.id} round onPress={() => setSizeId(s.id)} />
            ))}
          </Group>
        ) : null}

        {d.extras ? (
          <Group title="Extras" hint="Optional">
            {d.extras.map((e, i) => {
              const on = extras.includes(e.id);
              return <Option key={e.id} choice={e} first={i === 0} on={on} onPress={() => setExtras((x) => (on ? x.filter((y) => y !== e.id) : [...x, e.id]))} />;
            })}
          </Group>
        ) : null}

        <View className="gap-group px-screen">
          <Text variant="subheading">Anything we should know?</Text>
          <Input value={note} onChangeText={setNote} placeholder="No onions, please" maxLength={80} accessibilityLabel="Note for the kitchen" />
        </View>
      </ScrollView>

      <Pressable onPress={() => router.back()} hitSlop={6} accessibilityRole="button" accessibilityLabel="Close" className="absolute right-item top-item size-10 items-center justify-center rounded-full bg-background/90 active:opacity-70">
        <Icon as={XIcon} size={20} className="text-foreground" />
      </Pressable>

      <BottomBar>
        <View className="flex-row items-center gap-item">
          <Stepper value={qty} onChange={setQty} min={1} max={20} label="how many" />
          <Button
            size="lg"
            className="flex-1"
            onPress={() => tryAdd(d.restaurantId, { dishId: d.id, qty, sizeId, extraIds: extras, note: note.trim() || undefined }, basket, () => router.back())}>
            <Text>Add · {money(total)}</Text>
          </Button>
        </View>
      </BottomBar>
    </View>
  );
}

function Group({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <View className="gap-group px-screen">
      <View className="flex-row items-baseline justify-between">
        <Text variant="subheading">{title}</Text>
        <Text variant="caption" className="text-muted-foreground">
          {hint}
        </Text>
      </View>
      <View className="rounded-card border border-hairline border-border bg-card px-item">{children}</View>
    </View>
  );
}

/** A size (round, pick one) or an extra (square, pick any). */
function Option({ choice, on, first, round, onPress }: { choice: Choice; on: boolean; first: boolean; round?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole={round ? 'radio' : 'checkbox'}
      accessibilityState={{ checked: on }}
      className={cn('min-h-14 flex-row items-center gap-item py-3 active:opacity-70', !first && 'border-t border-hairline border-border')}>
      <View className={cn('size-6 items-center justify-center border-2', round ? 'rounded-full' : 'rounded-md', on ? 'border-primary bg-primary' : 'border-border')}>
        {on ? <Icon as={CheckIcon} size={14} className="text-primary-foreground" /> : null}
      </View>
      <Text className="min-w-0 flex-1">{choice.label}</Text>
      <Text variant="callout" className="text-muted-foreground">
        {choice.price ? `+${money(choice.price)}` : ''}
      </Text>
    </Pressable>
  );
}
