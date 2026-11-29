import { LinearGradient } from 'expo-linear-gradient';
import { CameraIcon, ChefHatIcon, CodeXmlIcon, MusicIcon, PenLineIcon, PenToolIcon, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { CATEGORIES, type CategoryId } from '@/lib/learn/data';
import { cn } from '@/lib/utils';

export const CATEGORY_ICON: Record<CategoryId, LucideIcon> = {
  photo: CameraIcon,
  design: PenToolIcon,
  code: CodeXmlIcon,
  writing: PenLineIcon,
  cooking: ChefHatIcon,
  music: MusicIcon,
};

// Drawn artwork for a course (no photos): its category's gradient, two soft
// circles of light and the category's icon. Swap for real cover images later.
export function CourseArt({
  category,
  seed = 'x',
  className,
  iconSize = 24,
  showIcon = true,
}: {
  category: CategoryId;
  seed?: string;
  className?: string;
  iconSize?: number;
  showIcon?: boolean;
}) {
  const c = CATEGORIES.find((x) => x.id === category)!;
  const n = [...seed].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return (
    <View className={cn('overflow-hidden', className)}>
      <LinearGradient colors={c.colors} start={{ x: (n % 4) / 4, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }} />
      <View className="absolute rounded-full bg-white/20" style={{ width: '65%', aspectRatio: 1, left: `${(n * 13) % 45}%`, top: `${-25 + ((n * 7) % 30)}%` }} />
      <View className="absolute rounded-full bg-black/10" style={{ width: '50%', aspectRatio: 1, right: '-12%', bottom: '-22%' }} />
      {showIcon ? (
        <View className="absolute inset-0 items-center justify-center">
          <Icon as={CATEGORY_ICON[category]} size={iconSize} className="text-white" strokeWidth={1.75} />
        </View>
      ) : null}
    </View>
  );
}
