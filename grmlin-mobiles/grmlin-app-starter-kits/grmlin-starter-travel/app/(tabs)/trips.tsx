import { Link, router } from 'expo-router';
import { LuggageIcon } from 'lucide-react-native';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { Panel, TabHeader } from '@/components/app/bits';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { dayKey, rangeLabel, tripWhen } from '@/lib/stays/logic';
import { stay } from '@/lib/stays/sample';
import { useStays } from '@/lib/stays/store';
import { cn } from '@/lib/utils';

export default function Trips() {
  const { bookings } = useStays();
  const today = dayKey();
  const sorted = [...bookings].sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const coming = sorted.filter((b) => tripWhen(b, today).state !== 'past');
  const past = sorted.filter((b) => tripWhen(b, today).state === 'past').reverse();

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Trips" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {coming.length ? (
          coming.map((b) => {
            const s = stay(b.stayId)!;
            const w = tripWhen(b, today);
            return (
              <Link key={b.id} href={{ pathname: '/trip/[id]', params: { id: b.id } }} asChild>
                <Pressable className="overflow-hidden rounded-card border border-hairline border-border bg-card active:opacity-90" accessibilityRole="button">
                  <Image source={IMG[s.images[0]]} className="w-full bg-muted" style={{ aspectRatio: 16 / 9 }} />
                  <View className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5">
                    <Text variant="caption" className="font-semibold">
                      {w.state === 'now' ? 'Now' : w.days === 0 ? 'Today' : `In ${w.days} ${w.days === 1 ? 'day' : 'days'}`}
                    </Text>
                  </View>
                  <View className="gap-line p-item">
                    <Text variant="subheading">{s.place.split(',')[0]}</Text>
                    <Text variant="callout" className="text-muted-foreground">
                      {s.title} · {rangeLabel(b.checkIn, b.checkOut)}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            );
          })
        ) : (
          <View className="items-center gap-item rounded-card bg-muted px-item py-section">
            <Icon as={LuggageIcon} size={32} className="text-muted-foreground" />
            <Text variant="heading">No trips booked yet</Text>
            <Text className="text-center text-muted-foreground">Time to dust off the bags and start planning.</Text>
            <Button onPress={() => router.navigate('/')}>
              <Text>Start searching</Text>
            </Button>
          </View>
        )}

        {past.length ? (
          <View className="gap-group">
            <Text variant="heading">Where you&apos;ve been</Text>
            <Panel>
              {past.map((b, i) => {
                const s = stay(b.stayId)!;
                return (
                  <Link key={b.id} href={{ pathname: '/trip/[id]', params: { id: b.id } }} asChild>
                    <Pressable className={cn('flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')} accessibilityRole="button">
                      <Image source={IMG[s.images[0]]} className="size-14 rounded-field bg-muted" />
                      <View className="min-w-0 flex-1 gap-line">
                        <Text className="font-medium">{s.place.split(',')[0]}</Text>
                        <Text variant="callout" className="text-muted-foreground">
                          {s.title} · {rangeLabel(b.checkIn, b.checkOut)}
                        </Text>
                      </View>
                    </Pressable>
                  </Link>
                );
              })}
            </Panel>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
