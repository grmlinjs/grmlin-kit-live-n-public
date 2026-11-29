import { View } from 'react-native';

import { IconTile, PersonAvatar } from '@/components/bank/bank-icon';
import { Text } from '@/components/ui/text';
import type { IconKey } from '@/lib/bank/types';
import { formatCents } from '@/lib/money';
import { cn } from '@/lib/utils';

export type Tone = 'success' | 'warning' | 'destructive' | 'info' | 'muted';
const DOT: Record<Tone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  info: 'bg-info',
  muted: 'bg-muted-foreground',
};

/** A bill, subscription, scheduled transfer or request: who, how much, and its status. */
export function StatusRow({
  icon,
  person,
  title,
  amountCents,
  meta,
  status,
  tone,
  first,
}: {
  icon?: IconKey;
  person?: string;
  title: string;
  amountCents: number;
  meta: string;
  status: string;
  tone: Tone;
  first?: boolean;
}) {
  return (
    <View className="min-h-[72px] flex-row items-center gap-item">
      {icon ? <IconTile icon={icon} /> : <PersonAvatar name={person ?? title} />}
      <View className={cn('min-w-0 flex-1 gap-line self-stretch justify-center py-3', !first && 'border-t border-hairline border-border')}>
        <View className="flex-row items-center justify-between gap-group">
          <Text numberOfLines={1} className="min-w-0 flex-1 font-medium">
            {title}
          </Text>
          <Text className="font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
            {formatCents(amountCents)}
          </Text>
        </View>
        <View className="flex-row items-center justify-between gap-group">
          <Text variant="callout" numberOfLines={1} className="min-w-0 flex-1 text-muted-foreground">
            {meta}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <View className={cn('size-2 rounded-full', DOT[tone])} />
            <Text variant="callout" className="text-muted-foreground">
              {status}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
