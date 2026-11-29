import { SearchIcon } from 'lucide-react-native';
import * as React from 'react';
import { SectionList, TextInput, View } from 'react-native';

import { Chips } from '@/components/bank/chips';
import { TransactionRow } from '@/components/bank/transaction-row';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { groupByDay } from '@/lib/bank/dates';
import { useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'in', label: 'Money in' },
  { value: 'out', label: 'Money out' },
] as const;

export default function Transactions() {
  const { transactions } = useBank();
  const { colors } = useColorScheme();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]['value']>('all');
  const [query, setQuery] = React.useState('');
  const q = query.trim().toLowerCase();

  const shown = transactions.filter(
    (t) =>
      (filter === 'all' || (filter === 'in' ? t.amountCents > 0 : t.amountCents < 0)) &&
      (!q || [t.title, t.category, t.method].some((v) => v.toLowerCase().includes(q)))
  );
  const sections = groupByDay(shown, (t) => t.at).map((g) => ({
    title: g.title,
    total: g.items.reduce((a, t) => a + (t.status === 'failed' ? 0 : t.amountCents), 0),
    data: g.items,
  }));

  return (
    <SectionList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      sections={sections}
      keyExtractor={(t) => t.id}
      stickySectionHeadersEnabled={false}
      contentContainerClassName="px-screen pb-section"
      ListHeaderComponent={
        <View className="gap-item pb-item pt-item">
          <View className="h-12 flex-row items-center gap-group rounded-full bg-muted px-item">
            <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search transactions"
              placeholderTextColor={colors.mutedForeground}
              accessibilityLabel="Search transactions"
              className="flex-1 text-foreground"
              style={{ fontFamily: FONTS.regular, fontSize: 16 }}
            />
          </View>
          <Chips options={FILTERS} value={filter} onChange={setFilter} />
        </View>
      }
      renderSectionHeader={({ section }) => (
        <View className="flex-row items-center justify-between pb-1 pt-item">
          <Text variant="callout" className="font-medium text-muted-foreground">
            {section.title}
          </Text>
          <Text variant="callout" className="text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>
            {formatCents(section.total, { sign: true })}
          </Text>
        </View>
      )}
      renderItem={({ item }) => <TransactionRow tx={item} />}
      ListEmptyComponent={
        <Text className="py-section text-center text-muted-foreground">
          {q ? `No transactions match “${query.trim()}”.` : 'No transactions yet.'}
        </Text>
      }
    />
  );
}
