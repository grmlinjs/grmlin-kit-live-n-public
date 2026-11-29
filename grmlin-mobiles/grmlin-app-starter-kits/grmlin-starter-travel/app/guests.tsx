import { router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { Sheet } from '@/components/app/sheet';
import { Stepper } from '@/components/stays/stepper';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { guestCount } from '@/lib/stays/logic';
import { stay } from '@/lib/stays/sample';
import { setGuests, useStays } from '@/lib/stays/store';
import type { Guests } from '@/lib/stays/types';
import { cn } from '@/lib/utils';

const ROWS: { key: keyof Guests; title: string; detail: string; min: number }[] = [
  { key: 'adults', title: 'Adults', detail: '13 and over', min: 1 },
  { key: 'children', title: 'Children', detail: 'Under 13', min: 0 },
  { key: 'pets', title: 'Pets', detail: 'Well behaved', min: 0 },
];

export default function GuestsSheet() {
  const params = useLocalSearchParams<{ stay?: string }>();
  const s = params.stay ? stay(params.stay) : undefined;
  const { guests } = useStays();
  const [g, setG] = React.useState<Guests>(guests);
  const over = s ? guestCount(g) > s.guests : false;

  return (
    <Sheet title="Who's coming?" description={s ? `${s.title} sleeps ${s.guests}.` : undefined}>
      <View className="rounded-card border border-hairline border-border bg-card px-item">
        {ROWS.map((r, i) => (
          <View key={r.key} className={cn('min-h-[72px] flex-row items-center gap-item py-3', i > 0 && 'border-t border-hairline border-border')}>
            <View className="min-w-0 flex-1 gap-line">
              <Text className="font-medium">{r.title}</Text>
              <Text variant="callout" className="text-muted-foreground">
                {r.detail}
              </Text>
            </View>
            <Stepper value={g[r.key]} onChange={(v) => setG((x) => ({ ...x, [r.key]: v }))} min={r.min} max={16} label={r.title} />
          </View>
        ))}
      </View>
      {over ? (
        <Text variant="callout" className="text-destructive">
          That&apos;s more than this place sleeps.
        </Text>
      ) : null}
      <Button
        size="lg"
        disabled={over}
        onPress={() => {
          setGuests(g);
          router.back();
        }}>
        <Text>Save</Text>
      </Button>
    </Sheet>
  );
}
