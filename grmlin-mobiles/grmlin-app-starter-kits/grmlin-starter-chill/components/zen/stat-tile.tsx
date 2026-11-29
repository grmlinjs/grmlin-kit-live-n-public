import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

export function StatTile({ icon, value, label }: { icon: LucideIcon; value: string | number; label: string }) {
  return (
    <View className="flex-1 items-center gap-line rounded-card border border-hairline border-border bg-card py-item">
      <Icon as={icon} size={20} className="text-brand-text" />
      <Text variant="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text variant="caption" className="text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}
