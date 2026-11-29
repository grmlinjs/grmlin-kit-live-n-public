import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const SIZES = { sm: 'size-9', md: 'size-12', xl: 'size-24' } as const;
const TEXT = { sm: 'text-[13px]', md: 'text-[16px]', xl: 'text-[30px]' } as const;
const TINTS = ['bg-primary/20', 'bg-info/20', 'bg-warning/20', 'bg-success/20', 'bg-destructive/15'];

/** A person shown by their initials on a steady soft tint. */
export function PersonAvatar({ name, size = 'md', className }: { name: string; size?: keyof typeof SIZES; className?: string }) {
  const tint = TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
  return (
    <View className={cn('shrink-0 items-center justify-center rounded-full', SIZES[size], tint, className)}>
      <Text className={cn('font-semibold', TEXT[size])}>{initials}</Text>
    </View>
  );
}
