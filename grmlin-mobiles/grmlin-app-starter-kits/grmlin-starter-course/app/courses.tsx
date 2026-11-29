import { useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { Chips } from '@/components/app/chips';
import { Panel } from '@/components/app/bits';
import { CourseRow } from '@/components/learn/course-row';
import { Text } from '@/components/ui/text';
import { CATEGORIES, COURSES } from '@/lib/learn/data';

const FILTERS = [{ value: 'all', label: 'All' }, ...CATEGORIES.map((c) => ({ value: c.id, label: c.title }))] as const;

export default function AllCourses() {
  const params = useLocalSearchParams<{ category?: string }>();
  const [filter, setFilter] = React.useState<string>(params.category ?? 'all');
  const list = COURSES.filter((c) => filter === 'all' || c.category === filter).sort((a, b) => b.rating - a.rating);
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-item px-screen pb-section pt-item">
      <Chips options={FILTERS} value={filter} onChange={setFilter} />
      <Text variant="callout" className="text-muted-foreground">
        {list.length} course{list.length === 1 ? '' : 's'}, best rated first
      </Text>
      <View>
        <Panel>
          {list.map((c, i) => (
            <CourseRow key={c.id} c={c} first={i === 0} />
          ))}
        </Panel>
      </View>
    </ScrollView>
  );
}
