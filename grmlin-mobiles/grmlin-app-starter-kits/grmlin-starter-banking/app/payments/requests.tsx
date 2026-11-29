import * as React from 'react';

import { GroupedList } from '@/components/bank/grouped-list';
import { StatusRow } from '@/components/bank/status-row';
import { dueLabel } from '@/lib/bank/dates';
import { useBank } from '@/lib/bank/store';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Waiting' },
  { value: 'paid', label: 'Paid' },
] as const;

export default function Requests() {
  const { requests } = useBank();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]['value']>('all');
  const want = (s: string) => filter === 'all' || filter === s;
  const row = (status: 'pending' | 'paid' | 'expired') =>
    requests
      .filter((q) => q.status === status)
      .map((q, i) => (
        <StatusRow
          key={q.id}
          first={i === 0}
          person={q.name}
          title={q.direction === 'out' ? q.name : `${q.name} asked you`}
          amountCents={q.amountCents}
          meta={q.description}
          status={status === 'pending' ? `Due ${dueLabel(q.due)}` : status === 'paid' ? 'Paid' : 'Expired'}
          tone={status === 'pending' ? 'warning' : status === 'paid' ? 'success' : 'muted'}
        />
      ));

  return (
    <GroupedList
      filters={FILTERS}
      filter={filter}
      onFilter={setFilter}
      empty="No requests here. Ask someone from their page in Recipients."
      groups={[
        ...(want('pending') ? [{ title: 'Waiting', rows: row('pending') }] : []),
        ...(want('paid') ? [{ title: 'Paid', rows: row('paid') }] : []),
        ...(filter === 'all' ? [{ title: 'Expired', rows: row('expired') }] : []),
      ]}
    />
  );
}
