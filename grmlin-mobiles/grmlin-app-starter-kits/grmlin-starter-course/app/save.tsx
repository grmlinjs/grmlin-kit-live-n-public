import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, PlusIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Sheet } from '@/components/app/sheet';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { courseById } from '@/lib/learn/data';
import { toggleInList, useLearn } from '@/lib/learn/store';
import { cn } from '@/lib/utils';

// Save a course: tick the lists it belongs in, or start a new one.
export default function SaveSheet() {
  const { course } = useLocalSearchParams<{ course: string }>();
  const { lists } = useLearn();
  const c = courseById(course);
  if (!c) return null;
  return (
    <Sheet title="Save to a list" description={c.title}>
      <View className="gap-group">
        {lists.map((l) => {
          const on = l.courseIds.includes(c.id);
          return (
            <Pressable
              key={l.id}
              onPress={() => {
                Haptics.selectionAsync();
                toggleInList(l.id, c.id);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              className={cn('min-h-14 flex-row items-center gap-item rounded-card border px-item', on ? 'border-primary bg-primary/10' : 'border-border bg-card active:bg-muted')}>
              <View className="min-w-0 flex-1">
                <Text className="font-medium">{l.name}</Text>
                <Text variant="caption" className="text-muted-foreground">
                  {l.courseIds.length} course{l.courseIds.length === 1 ? '' : 's'}
                </Text>
              </View>
              {on ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => {
            router.back();
            router.push({ pathname: '/list-new', params: { course: c.id } });
          }}
          accessibilityRole="button"
          className="min-h-14 flex-row items-center gap-item rounded-card border border-dashed border-border px-item active:bg-muted">
          <Icon as={PlusIcon} size={20} className="text-muted-foreground" />
          <Text className="font-medium text-muted-foreground">New list</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}
