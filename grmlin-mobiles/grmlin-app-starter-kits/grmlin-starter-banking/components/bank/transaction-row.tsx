import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import { IconTile, PersonAvatar } from '@/components/bank/bank-icon';
import { Text } from '@/components/ui/text';
import { timeLabel } from '@/lib/bank/dates';
import type { Transaction } from '@/lib/bank/types';
import { formatCents } from '@/lib/money';
import { cn } from '@/lib/utils';

export function TransactionRow({ tx, hidden }: { tx: Transaction; hidden?: boolean }) {
  const income = tx.amountCents > 0;
  return (
    <Link href={`/transaction/${tx.id}`} asChild>
      <Pressable accessibilityRole="button" className="min-h-16 flex-row items-center gap-item py-2 active:opacity-70">
        {tx.icon ? <IconTile icon={tx.icon} /> : <PersonAvatar name={tx.title} />}
        <View className="min-w-0 flex-1 gap-line">
          <Text numberOfLines={1} className="font-medium">
            {tx.title}
          </Text>
          <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
            {tx.status === 'pending' ? 'Pending · ' : tx.status === 'failed' ? 'Failed · ' : ''}
            {timeLabel(tx.at)}
          </Text>
        </View>
        <View className="items-end gap-line">
          <Text
            className={cn('font-semibold', income && 'text-brand-text', tx.status === 'failed' && 'text-muted-foreground line-through')}
            style={{ fontVariant: ['tabular-nums'] }}>
            {hidden ? '••••' : formatCents(tx.amountCents, { sign: true })}
          </Text>
          <Text variant="caption" numberOfLines={1} className="max-w-32 text-muted-foreground">
            {tx.method}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}
