import * as Haptics from 'expo-haptics';
import { MinusIcon, PlusIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

/** − value +, for 1-to-10 scores and other small whole numbers. */
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 10,
  label,
  size = 'md',
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: 'sm' | 'md';
}) {
  const b = size === 'sm' ? 'size-9' : 'size-11';
  const step = (d: number) => {
    const v = Math.min(max, Math.max(min, value + d));
    if (v !== value) {
      Haptics.selectionAsync();
      onChange(v);
    }
  };
  return (
    <View className="flex-row items-center gap-group" accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ min, max, now: value }}>
      <Pressable onPress={() => step(-1)} disabled={value <= min} hitSlop={6} accessibilityLabel={`Less ${label}`} className={cn(b, 'items-center justify-center rounded-full bg-muted active:opacity-70', value <= min && 'opacity-40')}>
        <Icon as={MinusIcon} size={18} className="text-foreground" />
      </Pressable>
      <Text className="min-w-7 text-center font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Pressable onPress={() => step(1)} disabled={value >= max} hitSlop={6} accessibilityLabel={`More ${label}`} className={cn(b, 'items-center justify-center rounded-full bg-muted active:opacity-70', value >= max && 'opacity-40')}>
        <Icon as={PlusIcon} size={18} className="text-foreground" />
      </Pressable>
    </View>
  );
}
