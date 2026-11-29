import { StarIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useColorScheme } from '@/lib/useColorScheme';

/** "★ 4.9 (1,280)". */
export function Rating({ value, count, light }: { value: number; count?: number; light?: boolean }) {
  const { colors } = useColorScheme();
  const color = light ? '#ffffff' : colors.warning;
  return (
    <View className="flex-row items-center gap-1" accessibilityLabel={`Rated ${value} out of 5`}>
      <Icon as={StarIcon} size={14} color={color} fill={color} />
      <Text variant="caption" className={light ? 'text-white' : undefined}>
        {value.toFixed(1)}
        {count ? <Text variant="caption" className={light ? 'text-white/80' : 'text-muted-foreground'}> ({count.toLocaleString('en-US')})</Text> : null}
      </Text>
    </View>
  );
}

/** Five stars, filled up to the rating: reviews. */
export function Stars({ value }: { value: number }) {
  const { colors } = useColorScheme();
  return (
    <View className="flex-row gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} as={StarIcon} size={13} color={i <= value ? colors.warning : colors.mutedForeground} fill={i <= value ? colors.warning : 'transparent'} />
      ))}
    </View>
  );
}
