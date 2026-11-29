import * as Haptics from 'expo-haptics';
import { Link } from 'expo-router';
import {
  AirVentIcon,
  BriefcaseIcon,
  CarIcon,
  CookingPotIcon,
  FlameIcon,
  FlowerIcon,
  HeartIcon,
  PawPrintIcon,
  StarIcon,
  WashingMachineIcon,
  WavesIcon,
  WavesLadderIcon,
  WifiIcon,
  BathIcon,
  type LucideIcon,
} from 'lucide-react-native';
import { Image, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { money } from '@/lib/stays/logic';
import { toggleSaved, useStays } from '@/lib/stays/store';
import type { Amenity, Experience, Stay } from '@/lib/stays/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

export const AMENITY: Record<Amenity, { label: string; icon: LucideIcon }> = {
  wifi: { label: 'Fast wifi', icon: WifiIcon },
  kitchen: { label: 'Kitchen', icon: CookingPotIcon },
  parking: { label: 'Free parking', icon: CarIcon },
  pool: { label: 'Pool', icon: WavesLadderIcon },
  fireplace: { label: 'Wood burner', icon: FlameIcon },
  'hot-tub': { label: 'Hot tub', icon: BathIcon },
  'sea-view': { label: 'Sea view', icon: WavesIcon },
  washer: { label: 'Washing machine', icon: WashingMachineIcon },
  workspace: { label: 'Desk to work at', icon: BriefcaseIcon },
  pets: { label: 'Pets welcome', icon: PawPrintIcon },
  aircon: { label: 'Air conditioning', icon: AirVentIcon },
  garden: { label: 'Garden', icon: FlowerIcon },
};

/** ★ 4.96 (212) */
export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  const { colors } = useColorScheme();
  return (
    <View className={cn('flex-row items-center gap-1', className)}>
      <Icon as={StarIcon} size={13} className="text-foreground" fill={colors.foreground} />
      <Text variant="callout" style={{ fontVariant: ['tabular-nums'] }}>
        {value.toFixed(2).replace(/0$/, '')}
        {count !== undefined ? <Text variant="callout" className="text-muted-foreground">{` (${count})`}</Text> : null}
      </Text>
    </View>
  );
}

/** The heart on a photo. Works for stays and experiences. */
export function SaveButton({ id, className }: { id: string; className?: string }) {
  const { saved } = useStays();
  const { colors } = useColorScheme();
  const on = saved.includes(id);
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        toggleSaved(id);
      }}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Remove from wishlist' : 'Save to wishlist'}
      className={cn('size-9 items-center justify-center rounded-full bg-black/25 active:opacity-70', className)}>
      <Icon as={HeartIcon} size={20} className={on ? 'text-destructive' : 'text-white'} fill={on ? colors.destructive : 'none'} />
    </Pressable>
  );
}

/** A small square for rows that scroll sideways: 160 × 160, as in the reference. */
export function StayTile({ s }: { s: Stay }) {
  return (
    <Link href={{ pathname: '/stay/[id]', params: { id: s.id } }} asChild>
      <Pressable style={{ width: 160 }} className="gap-group active:opacity-80" accessibilityRole="button" accessibilityLabel={`${s.title}, ${s.place}, ${money(s.price)} a night`}>
        <View>
          <Image source={IMG[s.images[0]]} className="rounded-card bg-muted" style={{ width: 160, height: 160 }} />
          {s.host.superhost ? (
            <View className="absolute left-2 top-2 rounded-full bg-background px-2 py-1">
              <Text variant="micro">Top host</Text>
            </View>
          ) : null}
          <SaveButton id={s.id} className="absolute right-1.5 top-1.5" />
        </View>
        <View className="gap-line">
          <Text variant="callout" numberOfLines={1} className="font-semibold">
            {s.title}
          </Text>
          <Text variant="caption" numberOfLines={1} className="text-muted-foreground">
            {s.place}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text variant="callout">
              <Text variant="callout" className="font-semibold">
                {money(s.price)}
              </Text>{' '}
              night
            </Text>
            <Rating value={s.rating} />
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

/** A full-width stay for lists: photo, then the words. */
export function StayCard({ s, sub }: { s: Stay; sub?: string }) {
  return (
    <Link href={{ pathname: '/stay/[id]', params: { id: s.id } }} asChild>
      <Pressable className="gap-item active:opacity-90" accessibilityRole="button" accessibilityLabel={`${s.title}, ${s.place}`}>
        <View>
          <Image source={IMG[s.images[0]]} className="w-full rounded-card bg-muted" style={{ aspectRatio: 1 }} />
          {s.host.superhost ? (
            <View className="absolute left-3 top-3 rounded-full bg-background px-3 py-1.5">
              <Text variant="caption" className="font-semibold">
                Top host
              </Text>
            </View>
          ) : null}
          <SaveButton id={s.id} className="absolute right-3 top-3" />
        </View>
        <View className="gap-line">
          <View className="flex-row items-center justify-between gap-group">
            <Text numberOfLines={1} className="min-w-0 flex-1 font-semibold">
              {s.place}
            </Text>
            <Rating value={s.rating} />
          </View>
          <Text variant="callout" className="text-muted-foreground">
            {sub ?? `${s.title} · ${s.bedrooms} ${s.bedrooms === 1 ? 'bedroom' : 'bedrooms'}`}
          </Text>
          <Text variant="callout">
            <Text variant="callout" className="font-semibold">
              {money(s.price)}
            </Text>{' '}
            a night
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

/** An experience: a tall photo with the words over it. */
export function ExperienceCard({ x, width }: { x: Experience; width: number }) {
  return (
    <Link href={{ pathname: '/experience/[id]', params: { id: x.id } }} asChild>
      <Pressable style={{ width }} className="gap-group active:opacity-80" accessibilityRole="button" accessibilityLabel={`${x.title}, ${x.place}, ${money(x.price)} a person`}>
        <View>
          <Image source={IMG[x.image]} className="w-full rounded-card bg-muted" style={{ aspectRatio: 4 / 5 }} />
          <SaveButton id={x.id} className="absolute right-2 top-2" />
        </View>
        <View className="gap-line">
          <Text variant="callout" numberOfLines={2} className="font-semibold">
            {x.title}
          </Text>
          <Text variant="caption" className="text-muted-foreground">
            {x.place} · {x.hours} {x.hours === 1 ? 'hour' : 'hours'}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text variant="callout">
              From{' '}
              <Text variant="callout" className="font-semibold">
                {money(x.price)}
              </Text>
            </Text>
            <Rating value={x.rating} />
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

/** A host's face, drawn from their first letter. */
export function HostFace({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center rounded-full bg-foreground">
      <Text className="font-semibold text-background" style={{ fontSize: size * 0.4 }}>
        {name[0]}
      </Text>
    </View>
  );
}
