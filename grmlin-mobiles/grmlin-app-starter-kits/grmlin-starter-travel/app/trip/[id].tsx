import { Link, router, useLocalSearchParams } from 'expo-router';
import { CalendarCheckIcon, MessageCircleIcon, PartyPopperIcon } from 'lucide-react-native';
import { Alert, Image, Pressable, View } from 'react-native';

import { DetailRow, Panel } from '@/components/app/bits';
import { HostFace } from '@/components/stays/cards';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { dayKey, guestLabel, longDate, money, nightsBetween, tripWhen } from '@/lib/stays/logic';
import { stay } from '@/lib/stays/sample';
import { cancelBooking, threadFor, useStays } from '@/lib/stays/store';

export default function Trip() {
  const { id, booked } = useLocalSearchParams<{ id: string; booked?: string }>();
  const { bookings } = useStays();
  const b = bookings.find((x) => x.id === id);
  const s = b ? stay(b.stayId) : undefined;
  if (!b || !s) return null;
  const w = tripWhen(b, dayKey());
  const nights = nightsBetween(b.checkIn, b.checkOut);

  return (
    <Screen>
      {booked ? (
        <View className="items-center gap-item rounded-card bg-primary/15 px-item py-section">
          <View className="size-14 items-center justify-center rounded-full bg-primary">
            <Icon as={PartyPopperIcon} size={26} className="text-primary-foreground" />
          </View>
          <Text variant="title" className="text-center">
            You&apos;re going!
          </Text>
          <Text className="text-center text-muted-foreground">{s.host.name} has your booking. Your code is {b.code}.</Text>
        </View>
      ) : null}

      <Link href={{ pathname: '/stay/[id]', params: { id: s.id } }} asChild>
        <Pressable className="active:opacity-90" accessibilityRole="button">
          <Image source={IMG[s.images[0]]} className="w-full rounded-card bg-muted" style={{ aspectRatio: 16 / 10 }} />
        </Pressable>
      </Link>
      <View className="gap-line">
        <Text variant="title">{s.place.split(',')[0]}</Text>
        <Text className="text-muted-foreground">{s.title}</Text>
        <Text variant="callout" className="font-medium text-brand-text">
          {w.state === 'upcoming' ? (w.days === 0 ? 'Today!' : `In ${w.days} ${w.days === 1 ? 'day' : 'days'}`) : w.state === 'now' ? 'You’re there now' : 'Past trip'}
        </Text>
      </View>

      <View className="flex-row">
        <View className="flex-1 gap-line border-r border-hairline border-border pr-item">
          <Text variant="caption" className="text-muted-foreground">
            CHECK IN
          </Text>
          <Text className="font-semibold">{longDate(b.checkIn)}</Text>
          <Text variant="callout" className="text-muted-foreground">
            After 3pm
          </Text>
        </View>
        <View className="flex-1 gap-line pl-item">
          <Text variant="caption" className="text-muted-foreground">
            CHECK OUT
          </Text>
          <Text className="font-semibold">{longDate(b.checkOut)}</Text>
          <Text variant="callout" className="text-muted-foreground">
            Before 11am
          </Text>
        </View>
      </View>

      <Panel className="flex-row items-center gap-item py-item">
        <HostFace name={s.host.name} />
        <View className="min-w-0 flex-1 gap-line">
          <Text className="font-semibold">Your host, {s.host.name}</Text>
          <Text variant="callout" className="text-muted-foreground">
            {s.host.superhost ? 'Top host' : `${s.host.years} years hosting`}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push({ pathname: '/chat/[id]', params: { id: threadFor(s.id) } })}
          accessibilityRole="button"
          accessibilityLabel={`Message ${s.host.name}`}
          className="size-11 items-center justify-center rounded-full bg-muted active:opacity-70">
          <Icon as={MessageCircleIcon} size={20} className="text-foreground" />
        </Pressable>
      </Panel>

      <Panel>
        <DetailRow first label="Booking code" value={b.code} />
        <DetailRow label="Guests" value={guestLabel(b.guests)} />
        <DetailRow label="Nights" value={String(nights)} />
        <DetailRow label="Paid" value={money(b.total)} />
      </Panel>

      {w.state === 'upcoming' ? (
        <Button
          variant="outline"
          onPress={() =>
            Alert.alert('Cancel this trip?', w.days >= 5 ? 'You’ll get a full refund.' : 'It’s less than 5 days away, so the first night isn’t refunded.', [
              { text: 'Keep it', style: 'cancel' },
              {
                text: 'Cancel trip',
                style: 'destructive',
                onPress: () => {
                  router.back();
                  cancelBooking(b.id);
                },
              },
            ])
          }>
          <Icon as={CalendarCheckIcon} size={18} className="text-foreground" />
          <Text>Cancel trip</Text>
        </Button>
      ) : null}
    </Screen>
  );
}
