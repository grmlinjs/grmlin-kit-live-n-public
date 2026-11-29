import { ScrollView, View } from 'react-native';

import { Chips } from '@/components/bank/chips';
import { Panel } from '@/components/bank/bits';
import { Text } from '@/components/ui/text';

/** A list with filter chips on top and grouped boxes below: the payments screens. */
export function GroupedList<T extends string>({
  intro,
  filters,
  filter,
  onFilter,
  groups,
  empty,
}: {
  intro?: React.ReactNode;
  filters: readonly { value: T; label: string }[];
  filter: T;
  onFilter: (v: T) => void;
  groups: { title: string; rows: React.ReactNode[] }[];
  empty: string;
}) {
  const shown = groups.filter((g) => g.rows.length);
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-section px-screen pb-section pt-item">
      {intro}
      <Chips options={filters} value={filter} onChange={onFilter} />
      {shown.length ? (
        shown.map((g) => (
          <View key={g.title} className="gap-group">
            <Text variant="callout" className="px-1 font-medium text-muted-foreground">
              {g.title}
            </Text>
            <Panel>{g.rows}</Panel>
          </View>
        ))
      ) : (
        <Text className="py-section text-center text-muted-foreground">{empty}</Text>
      )}
    </ScrollView>
  );
}

/** Group by a key, keeping the order keys first appear. */
export function groupBy<X>(items: X[], key: (x: X) => string) {
  const out: { title: string; items: X[] }[] = [];
  for (const it of items) {
    const k = key(it);
    const g = out.find((x) => x.title === k);
    if (g) g.items.push(it);
    else out.push({ title: k, items: [it] });
  }
  return out;
}
