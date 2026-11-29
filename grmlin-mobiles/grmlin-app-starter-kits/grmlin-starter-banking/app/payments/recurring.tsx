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
  { value: 'paused', label: 'Paused' },
] as const;

export default function Recurring() {
  const { recurring } = useBank();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]['value']>('all');
  const shown = recurring.filter((d) => filter === 'all' || (filter === 'active') === d.active);
  const monthly = recurring
    .filter((d) => d.active)
    .reduce((a, d) => a + (d.frequency === 'Yearly' ? Math.round(d.amountCents / 12) : d.amountCents), 0);

  return (
    <GroupedList
      intro={
        <View className="gap-line">
          <Text variant="callout" className="text-muted-foreground">
            Subscriptions, about each month
          </Text>
          <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
            {formatCents(monthly)}
          </Text>
        </View>
      }
      filters={FILTERS}
      filter={filter}
      onFilter={setFilter}
      empty="No card payments here."
      groups={groupBy(shown, (d) => d.category).map((g) => ({
        title: g.title,
        rows: g.items.map((d, i) => (
          <StatusRow
            key={d.id}
            first={i === 0}
            icon={d.icon}
            title={d.name}
            amountCents={d.amountCents}
            meta={`${d.frequency} · card •••• ${d.account}`}
            status={d.active ? `Next ${dueLabel(d.next)}` : 'Paused'}
            tone={d.active ? 'success' : 'warning'}
          />
        )),
      }))}
    />
  );
}
