import * as React from 'react';
import { View } from 'react-native';

import { groupBy, GroupedList } from '@/components/bank/grouped-list';
import { StatusRow } from '@/components/bank/status-row';
import { Text } from '@/components/ui/text';
import { dueLabel } from '@/lib/bank/dates';
import { useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

export default function DirectDebits() {
  const { directDebits } = useBank();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]['value']>('all');
  const shown = directDebits.filter((d) => filter === 'all' || (filter === 'active') === d.active);
  const monthly = directDebits.filter((d) => d.active).reduce((a, d) => a + d.amountCents, 0);

  return (
    <GroupedList
      intro={
        <View className="gap-line">
          <Text variant="callout" className="text-muted-foreground">
            Going out each month
          </Text>
          <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
            {formatCents(monthly)}
          </Text>
        </View>
      }
      filters={FILTERS}
      filter={filter}
      onFilter={setFilter}
      empty="No direct debits here."
      groups={groupBy(shown, (d) => d.category).map((g) => ({
        title: g.title,
        rows: g.items.map((d, i) => (
          <StatusRow
            key={d.id}
            first={i === 0}
            icon={d.icon}
            title={d.name}
            amountCents={d.amountCents}
            meta={`${d.frequency} · •••• ${d.account}`}
            status={d.active ? `Next ${dueLabel(d.next)}` : 'Cancelled'}
            tone={d.active ? 'success' : 'destructive'}
          />
        )),
      }))}
    />
  );
}
