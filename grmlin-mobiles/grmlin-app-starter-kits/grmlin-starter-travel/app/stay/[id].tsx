import { Link, router, useLocalSearchParams } from 'expo-router';
import { ChevronLeftIcon, DoorOpenIcon, KeyRoundIcon, MapPinIcon, MessageCircleIcon, ShareIcon, SparklesIcon } from 'lucide-react-native';
import * as React from 'react';
import { FlatList, Image, Pressable, ScrollView, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AMENITY, HostFace, Rating, SaveButton } from '@/components/stays/cards';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { money, nightsBetween, rangeFree, rangeLabel } from '@/lib/stays/logic';
import { stay as stayById } from '@/lib/stays/sample';
import { threadFor, useStays } from '@/lib/stays/store';
import { cn } from '@/lib/utils';

const PHOTO = 500;

export default function StayPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { checkIn, checkOut, guests } = useStays();
  const [photo, setPhoto] = React.useState(0);
  const [allAmenities, setAllAmenities] = React.useState(false);
  const s = stayById(id);
  if (!s) return null;
  const hasDates = !!checkIn && !!checkOut;
  const free = hasDates && rangeFree(s, checkIn!, checkOut!);
  const tooMany = guests.adults + guests.children > s.guests;
  const nights = hasDates ? nightsBetween(checkIn!, checkOut!) : 0;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Photos edge to edge, swiped sideways. */}
        <View style={{ height: PHOTO }}>
          <FlatList
            data={s.images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(img, i) => `${img}${i}`}
            onMomentumScrollEnd={(e) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => <Image source={IMG[item]} style={{ width, height: PHOTO }} className="bg-muted" accessibilityIgnoresInvertColors />}
          />
          <View className="absolute right-item rounded-full bg-black/50 px-3 py-1" style={{ bottom: 46 }}>
            <Text variant="caption" className="font-medium text-white">
              {photo + 1} / {s.images.length}
            </Text>
          </View>
        </View>

        {/* The words ride up over the photo on a rounded sheet. */}
        <View className="-mt-[30px] gap-section rounded-t-sheet bg-background px-screen pt-section">
          <View className="items-center gap-group">
            <Text variant="title" className="text-center">
              {s.title}
            </Text>
            <Text className="text-center text-muted-foreground">{s.place}</Text>
            <Text variant="callout" className="text-center text-muted-foreground">
              {s.guests} guests · {s.bedrooms} {s.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · {s.beds} {s.beds === 1 ? 'bed' : 'beds'} · {s.baths} {s.baths === 1 ? 'bath' : 'baths'}
            </Text>
            <View className="mt-group flex-row items-center rounded-full border border-hairline border-border">
              <View className="border-r border-hairline border-border px-item py-group">
                <Rating value={s.rating} />
              </View>
              <Text variant="callout" className="px-item">
                {s.reviewCount} reviews
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-item border-y border-hairline border-border py-item">
            <HostFace name={s.host.name} />
            <View className="min-w-0 flex-1 gap-line">
              <Text className="font-semibold">Hosted by {s.host.name}</Text>
              <Text variant="callout" className="text-muted-foreground">
                {s.host.superhost ? 'Top host · ' : ''}
                {s.host.years} years hosting
              </Text>
            </View>
          </View>

          <Text>{s.description}</Text>

          <View className="gap-item">
            <Text variant="heading">What this place has</Text>
            {(allAmenities ? s.amenities : s.amenities.slice(0, 5)).map((a) => (
              <View key={a} className="flex-row items-center gap-item">
                <Icon as={AMENITY[a].icon} size={22} className="text-foreground" />
                <Text>{AMENITY[a].label}</Text>
              </View>
            ))}
            {s.amenities.length > 5 ? (
              <Button variant="outline" onPress={() => setAllAmenities((x) => !x)}>
                <Text>{allAmenities ? 'Show fewer' : `Show all ${s.amenities.length}`}</Text>
              </Button>
            ) : null}
          </View>

          <View className="gap-item">
            <Text variant="heading">Things to know</Text>
            {[
              { icon: KeyRoundIcon, text: 'Check in after 3pm with a door code' },
              { icon: DoorOpenIcon, text: 'Check out before 11am' },
              { icon: SparklesIcon, text: 'Free cancellation up to 5 days before' },
              { icon: MapPinIcon, text: `Exact address after you book, in ${s.place.split(',')[0]}` },
            ].map((t) => (
              <View key={t.text} className="flex-row items-center gap-item">
                <Icon as={t.icon} size={20} className="text-muted-foreground" />
                <Text variant="callout" className="flex-1">
                  {t.text}
                </Text>
              </View>
            ))}
          </View>

          <View className="gap-item">
            <View className="flex-row items-center justify-between">
              <Text variant="heading">Reviews</Text>
              <Rating value={s.rating} count={s.reviewCount} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-screen" contentContainerClassName="gap-group px-screen">
              {s.reviews.map((r, i) => (
                <View key={i} className="w-[280px] gap-group rounded-card bg-muted p-item">
                  <View className="flex-row items-center gap-group">
                    <HostFace name={r.name} size={36} />
                    <View>
                      <Text variant="callout" className="font-semibold">
                        {r.name}
                      </Text>
                      <Text variant="caption" className="text-muted-foreground">
                        {r.when} · {'★'.repeat(r.rating)}
                      </Text>
                    </View>
                  </View>
                  <Text variant="callout">{r.text}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          <Button
            variant="secondary"
            onPress={() => {
              const t = threadFor(s.id);
              router.push({ pathname: '/chat/[id]', params: { id: t } });
            }}>
            <Icon as={MessageCircleIcon} size={18} className="text-secondary-foreground" />
            <Text>Message {s.host.name}</Text>
          </Button>
        </View>
      </ScrollView>

      {/* Over the photo: back, share, save. Round, on a soft background (5.3). */}
      <View pointerEvents="box-none" className="absolute inset-x-0 top-0 flex-row items-center justify-between px-item" style={{ paddingTop: insets.top + 4 }}>
        <Round icon={ChevronLeftIcon} label="Back" onPress={() => router.back()} />
        <View className="flex-row gap-group">
          <Round icon={ShareIcon} label="Share" onPress={() => Share.share({ message: `${s.title} in ${s.place}, on Grmlin Stays` })} />
          <SaveButton id={s.id} className="size-11 bg-background/90" />
        </View>
      </View>

      <BottomBar>
        <View className="flex-row items-center gap-item">
          <Link href={{ pathname: '/dates', params: { stay: s.id } }} asChild>
            <Pressable className="min-w-0 flex-1 gap-line" accessibilityRole="button" accessibilityLabel="Change dates">
              <Text className="font-semibold">
                {money(s.price)} <Text className="font-normal">night</Text>
              </Text>
              <Text variant="callout" numberOfLines={1} className={cn('underline', hasDates && !free ? 'text-destructive' : 'text-muted-foreground')}>
                {!hasDates ? 'Add dates' : !free ? 'Those dates are taken' : tooMany ? `Sleeps ${s.guests} at most` : `${rangeLabel(checkIn!, checkOut!)} · ${nights} ${nights === 1 ? 'night' : 'nights'}`}
              </Text>
            </Pressable>
          </Link>
          {hasDates && free && !tooMany ? (
            <Link href={{ pathname: '/book/[id]', params: { id: s.id } }} asChild>
              <Button size="lg" className="px-8">
                <Text>Reserve</Text>
              </Button>
            </Link>
          ) : (
            <Link href={{ pathname: tooMany && hasDates && free ? '/guests' : '/dates', params: { stay: s.id } }} asChild>
              <Button size="lg" className="px-6">
                <Text>{tooMany && hasDates && free ? 'Change guests' : 'Pick dates'}</Text>
              </Button>
            </Link>
          )}
        </View>
      </BottomBar>
    </View>
  );
}

function Round({ icon, label, onPress }: { icon: typeof ShareIcon; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={4} accessibilityRole="button" accessibilityLabel={label} className="size-11 items-center justify-center rounded-full bg-background/90 active:opacity-70">
      <Icon as={icon} size={20} className="text-foreground" />
    </Pressable>
  );
}
