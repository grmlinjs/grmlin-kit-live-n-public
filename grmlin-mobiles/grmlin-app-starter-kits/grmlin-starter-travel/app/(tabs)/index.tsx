import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { CompassIcon, HomeIcon, MapIcon, SearchIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SectionHeader } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { ExperienceCard, StayCard, StayTile } from '@/components/stays/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { guestLabel, rangeLabel, searchStays } from '@/lib/stays/logic';
import { EXPERIENCES, PLACES, STAYS } from '@/lib/stays/sample';
import { useStays } from '@/lib/stays/store';
import { KINDS, type Kind } from '@/lib/stays/types';
import { cn } from '@/lib/utils';

type Mode = 'homes' | 'experiences';

export default function Explore() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { checkIn, checkOut, guests, recent } = useStays();
  const [mode, setMode] = React.useState<Mode>('homes');
  const [kind, setKind] = React.useState<Kind | 'all'>('all');
  const when = checkIn && checkOut ? rangeLabel(checkIn, checkOut) : 'Any week';
  const list = searchStays({ kind });
  // A stay in the place she searched last, for the "continue planning" card.
  const plan = recent[0] ? searchStays({ where: recent[0] })[0] : undefined;

  const rows: { title: string; stays: typeof STAYS }[] = [
    { title: 'Cosy cabins', stays: STAYS.filter((s) => s.kind === 'cabin') },
    { title: 'Pools in the sun', stays: STAYS.filter((s) => s.kind === 'pool') },
    { title: 'City breaks', stays: STAYS.filter((s) => s.kind === 'city' || s.kind === 'beach') },
  ];

  return (
    <View className="flex-1 bg-background">
      {/* Search, and Homes or Experiences. */}
      <View className="gap-item border-b border-hairline border-border bg-background px-screen pb-group" style={{ paddingTop: insets.top + 8 }}>
        <Link href="/search" asChild>
          <Pressable
            className="h-14 flex-row items-center gap-item rounded-full border border-hairline border-border bg-card px-item active:bg-muted"
            style={{ shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}
            accessibilityRole="search">
            <Icon as={SearchIcon} size={20} className="text-foreground" />
            <View className="min-w-0 flex-1">
              <Text className="font-semibold">Where to?</Text>
              <Text variant="caption" numberOfLines={1} className="text-muted-foreground">
                Anywhere · {when} · {guestLabel(guests)}
              </Text>
            </View>
          </Pressable>
        </Link>
        <View className="flex-row justify-center gap-section">
          {(
            [
              { value: 'homes', label: 'Homes', icon: HomeIcon },
              { value: 'experiences', label: 'Experiences', icon: CompassIcon },
            ] as const
          ).map((m) => {
            const on = mode === m.value;
            return (
              <Pressable
                key={m.value}
                onPress={() => {
                  Haptics.selectionAsync();
                  setMode(m.value);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                className={cn('items-center gap-1 border-b-2 px-1 pb-group pt-1', on ? 'border-foreground' : 'border-transparent')}>
                <Icon as={m.icon} size={22} className={on ? 'text-foreground' : 'text-muted-foreground'} />
                <Text variant="caption" className={cn('font-semibold', !on && 'text-muted-foreground')}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {mode === 'homes' ? (
        <ScrollView contentContainerClassName="gap-section pb-section pt-item">
          <View className="pl-screen">
            <Chips options={KINDS} value={kind} onChange={setKind} />
          </View>

          {kind === 'all' ? (
            <>
              {/* Pick up where she left off. */}
              {recent[0] && plan ? (
                <View className="px-screen">
                  <Pressable
                    onPress={() => router.push({ pathname: '/search', params: { where: recent[0] } })}
                    className="flex-row items-center gap-item rounded-card bg-muted p-item active:opacity-80"
                    accessibilityRole="button">
                    <Text className="min-w-0 flex-1 font-medium">Continue planning your trip to {recent[0]}</Text>
                    <View className="size-16">
                      <Image source={IMG[plan.images[1] ?? plan.images[0]]} className="absolute left-1 top-0 size-16 rotate-12 rounded-field border-2 border-background" />
                      <Image source={IMG[plan.images[0]]} className="size-16 rounded-field border-2 border-background" />
                    </View>
                  </Pressable>
                </View>
              ) : null}

              {rows.map((r) => (
                <View key={r.title} className="gap-item">
                  <View className="px-screen">
                    <SectionHeader title={r.title} />
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-[15px] px-screen">
                    {r.stays.map((s) => (
                      <StayTile key={s.id} s={s} />
                    ))}
                  </ScrollView>
                </View>
              ))}

              <View className="gap-item">
                <View className="px-screen">
                  <SectionHeader title="Where to next" />
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-item px-screen">
                  {PLACES.map((p) => (
                    <Pressable key={p.name} onPress={() => router.push({ pathname: '/search', params: { where: p.name } })} className="active:opacity-80" accessibilityRole="button">
                      <Image source={IMG[p.image]} className="rounded-card bg-muted" style={{ width: 120, height: 150 }} />
                      <View className="absolute inset-x-0 bottom-0 rounded-b-card bg-black/40 px-group py-group">
                        <Text variant="callout" className="font-semibold text-white">
                          {p.name}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </>
          ) : null}

          <View className="gap-section px-screen">
            <SectionHeader title={kind === 'all' ? 'All stays' : `${list.length} ${list.length === 1 ? 'stay' : 'stays'}`} />
            {list.map((s) => (
              <StayCard key={s.id} s={s} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <ScrollView contentContainerClassName="gap-item px-screen pb-section pt-item">
          <Text className="text-muted-foreground">Things to do, run by people who live there.</Text>
          <View className="flex-row flex-wrap justify-between gap-y-section">
            {EXPERIENCES.map((x) => (
              <ExperienceCard key={x.id} x={x} width={(width - 48 - 16) / 2} />
            ))}
          </View>
        </ScrollView>
      )}

      {/* Map, floating at the bottom. */}
      {mode === 'homes' ? (
        <View pointerEvents="box-none" className="absolute inset-x-0 bottom-item items-center">
          <Link href={{ pathname: '/map', params: { kind } }} asChild>
            <Pressable className="h-12 flex-row items-center gap-group rounded-full bg-foreground px-5 active:opacity-90" accessibilityRole="button" style={{ shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
              <Text className="font-semibold text-background">Map</Text>
              <Icon as={MapIcon} size={18} className="text-primary" />
            </Pressable>
          </Link>
        </View>
      ) : null}
    </View>
  );
}
