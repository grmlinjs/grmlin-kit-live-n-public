import * as Linking from 'expo-linking';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ArrowUpRightIcon, MessageCircleQuestionIcon } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { IconTile, PersonAvatar } from '@/components/bank/bank-icon';
import { CopyRow, DetailRow, Panel } from '@/components/bank/bits';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';
import { cn } from '@/lib/utils';

const STATUS = { completed: 'Completed', pending: 'Pending', failed: 'Failed' } as const;

export default function TransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactions } = useBank();
  const tx = transactions.find((t) => t.id === id);

  if (!tx)
    return (
      <View className="flex-1 items-center justify-center bg-background px-screen">
        <Text className="text-center text-muted-foreground">This transaction isn&apos;t here any more.</Text>
      </View>
    );

  const at = new Date(tx.at);
  const income = tx.amountCents > 0;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section px-screen pb-section pt-item">
      <Stack.Screen options={{ title: income ? 'Money in' : 'Payment' }} />
      <View className="items-center gap-item">
        {tx.icon ? <IconTile icon={tx.icon} size="xxl" /> : <PersonAvatar name={tx.title} size="xxl" />}
        <View className="items-center gap-line">
          <Text
            variant="display"
            className={cn(income && 'text-brand-text', tx.status === 'failed' && 'text-muted-foreground line-through')}
            style={{ fontVariant: ['tabular-nums'] }}>
            {formatCents(tx.amountCents, { sign: true })}
          </Text>
          <Text variant="subheading">{tx.title}</Text>
          <Text variant="callout" className={cn('text-muted-foreground', tx.status === 'failed' && 'text-destructive')}>
            {STATUS[tx.status]} · {at.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Text>
        </View>
      </View>

      <Panel>
        <DetailRow first label="Category" value={tx.category} />
        <DetailRow label="Paid with" value={tx.method} />
        {tx.reason ? <DetailRow label="Reason" value={tx.reason} /> : null}
        <DetailRow label="Date" value={at.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })} />
        <DetailRow label="Time" value={at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} />
        <DetailRow label="Status" value={STATUS[tx.status]} />
        <CopyRow label="Reference" value={tx.reference} />
      </Panel>

      <View className="gap-group">
        {tx.recipientId && !income ? (
          <Button size="lg" onPress={() => router.push({ pathname: '/send', params: { recipient: tx.recipientId, mode: 'send' } })}>
            <Icon as={ArrowUpRightIcon} className="text-primary-foreground" />
            <Text>Send again</Text>
          </Button>
        ) : null}
        <Button
          size="lg"
          variant="secondary"
          onPress={() => Linking.openURL(`mailto:help@example.com?subject=${encodeURIComponent(`Transaction ${tx.reference}`)}`)}>
          <Icon as={MessageCircleQuestionIcon} className="text-secondary-foreground" />
          <Text>Report a problem</Text>
        </Button>
      </View>
    </ScrollView>
  );
}
