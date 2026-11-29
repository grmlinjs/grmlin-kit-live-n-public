import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIcon, MoonIcon, ScanLineIcon, SunriseIcon, TargetIcon, WindIcon, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { CATEGORIES, type CategoryId } from '@/lib/zen/data';
import { cn } from '@/lib/utils';

export const CATEGORY_ICON: Record<CategoryId, LucideIcon> = {
  sleep: MoonIcon,
  focus: TargetIcon,
  anxiety: WindIcon,
  breathe: ActivityIcon,
  body: ScanLineIcon,
  morning: SunriseIcon,
};

// Drawn artwork for a session (no photos): its category's gradient, two soft
// circles of light, and the category's icon. Offline, and needs no credits.
export function SessionArt({
  category,
  seed = '0',
  className,
  iconSize = 22,
  showIcon = true,
}: {
  category: CategoryId;
  seed?: string;
  className?: string;
  iconSize?: number;
  showIcon?: boolean;
}) {
  const c = CATEGORIES.find((x) => x.id === category)!;
  const n = Number(seed) || seed.length;
  return (
    <View className={cn('overflow-hidden', className)}>
      <LinearGradient colors={c.colors} start={{ x: (n % 3) / 3, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }} />
      <View
        className="absolute rounded-full bg-white/20"
        style={{ width: '70%', aspectRatio: 1, left: `${10 + (n * 17) % 40}%`, top: `${-20 + (n * 11) % 30}%` }}
      />
      <View
        className="absolute rounded-full bg-white/10"
        style={{ width: '55%', aspectRatio: 1, right: `${-15 + (n * 7) % 20}%`, bottom: '-25%' }}
      />
      {showIcon ? (
        <View className="absolute inset-0 items-center justify-center">
          <Icon as={CATEGORY_ICON[category]} size={iconSize} className="text-white" strokeWidth={1.75} />
        </View>
      ) : null}
    </View>
  );
}
