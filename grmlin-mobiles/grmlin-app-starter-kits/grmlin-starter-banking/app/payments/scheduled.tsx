import * as React from 'react';

import { GroupedList } from '@/components/bank/grouped-list';
import { StatusRow } from '@/components/bank/status-row';
import { dueLabel } from '@/lib/bank/dates';
import { useBank } from '@/lib/bank/store';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'done', label: 'Sent' },
  { value: 'failed', label: 'Failed' },
] as const;

const GROUPS = [
  { status: 'upcoming', title: 'Upcoming', label: (d: string) => dueLabel(d), tone: 'info' },
  { status: 'failed', title: 'Failed: check your balance', label: () => 'Failed', tone: 'destructive' },
  { status: 'completed', title: 'Sent', label: () => 'Sent', tone: 'success' },
] as const;

export default function Scheduled() {
  const { scheduled } = useBank();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]['value']>('all');
  const want = (s: string) => filter === 'all' || filter === s || (filter === 'done' && s === 'completed');

  return (
    <GroupedList
      filters={FILTERS}
      filter={filter}
      onFilter={setFilter}
      empty="No scheduled transfers here."
      groups={GROUPS.filter((g) => want(g.status)).map((g) => ({
        title: g.title,
        rows: scheduled
          .filter((s) => s.status === g.status)
          .sort((a, b) => a.on.localeCompare(b.on))
          .map((s, i) => (
            <StatusRow
              key={s.id}
              first={i === 0}
              person={s.name}
              title={s.name}
              amountCents={s.amountCents}
              meta={s.description}
              status={g.label(s.on)}
              tone={g.tone}
            />
          )),
      }))}
    />
  );
}
