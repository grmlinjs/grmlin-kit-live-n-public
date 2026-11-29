import {
  AlertTriangleIcon, AppleIcon, ArrowDownLeftIcon, BanknoteIcon, BookIcon, CalendarIcon, CarIcon,
  CheckCircleIcon, CloudIcon, CoffeeIcon, CreditCardIcon, DropletIcon, DumbbellIcon, FileTextIcon,
  FlameIcon, GiftIcon, GlobeIcon, HeartPulseIcon, HomeIcon, LandmarkIcon, LightbulbIcon, LockIcon,
  MapPinIcon, MusicIcon, PenToolIcon, PhoneIcon, PlayIcon, SendIcon, ShieldIcon, ShoppingBagIcon,
  ShoppingCartIcon, SmartphoneIcon, UsersIcon, WifiIcon, type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { IconKey } from '@/lib/bank/types';
import { cn } from '@/lib/utils';

const ICONS: Record<IconKey, LucideIcon> = {
  apple: AppleIcon, globe: GlobeIcon, bag: ShoppingBagIcon, pin: MapPinIcon, bank: LandmarkIcon,
  play: PlayIcon, car: CarIcon, cart: ShoppingCartIcon, gift: GiftIcon, coffee: CoffeeIcon,
  bulb: LightbulbIcon, home: HomeIcon, shield: ShieldIcon, heart: HeartPulseIcon, wifi: WifiIcon,
  drop: DropletIcon, flame: FlameIcon, book: BookIcon, music: MusicIcon, cloud: CloudIcon,
  pen: PenToolIcon, dumbbell: DumbbellIcon, phone: PhoneIcon, file: FileTextIcon, card: CreditCardIcon,
  lock: LockIcon, alert: AlertTriangleIcon, check: CheckCircleIcon, send: SendIcon,
  'arrow-in': ArrowDownLeftIcon, users: UsersIcon, calendar: CalendarIcon, banknote: BanknoteIcon,
  smartphone: SmartphoneIcon,
};

const SIZES = { sm: 'size-10', md: 'size-12', lg: 'size-14', xl: 'size-20', xxl: 'size-24' } as const;
const ICON_PX = { sm: 18, md: 20, lg: 22, xl: 30, xxl: 34 } as const;
const TEXT = { sm: 'text-[13px]', md: 'text-[15px]', lg: 'text-[17px]', xl: 'text-[26px]', xxl: 'text-[30px]' } as const;

type Size = keyof typeof SIZES;

/** A round tile with an icon: a shop, a bill, a notification. */
export function IconTile({ icon, size = 'md', className }: { icon: IconKey; size?: Size; className?: string }) {
  return (
    <View className={cn('shrink-0 items-center justify-center rounded-full bg-muted', SIZES[size], className)}>
      <Icon as={ICONS[icon]} size={ICON_PX[size]} className="text-foreground" />
    </View>
  );
}

export const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

// A soft, steady tint per person, so the same person always looks the same.
const TINTS = ['bg-primary/20', 'bg-info/20', 'bg-warning/20', 'bg-success/20', 'bg-destructive/15'];
const tintFor = (name: string) => TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

/** A person: their initials on a soft tint. */
export function PersonAvatar({ name, size = 'md', className }: { name: string; size?: Size; className?: string }) {
  return (
    <View className={cn('shrink-0 items-center justify-center rounded-full', SIZES[size], tintFor(name), className)}>
      <Text className={cn('font-semibold text-foreground', TEXT[size])}>{initialsOf(name)}</Text>
    </View>
  );
}
