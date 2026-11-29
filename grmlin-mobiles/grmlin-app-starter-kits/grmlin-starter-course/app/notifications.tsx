import { Stack } from 'expo-router';
import { AwardIcon, BellIcon, BookOpenIcon, UsersIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Chips } from '@/components/app/chips';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { markAllNotesRead, markNoteRead, useLearn, type NoteType } from '@/lib/learn/store';
import { cn } from '@/lib/utils';

const ICON: Record<NoteType, LucideIcon> = { courses: BookOpenIcon, certificates: AwardIcon, reminders: BellIcon, social: UsersIcon };
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'courses', label: 'Courses' },
  { value: 'certificates', label: 'Certificates' },
  { value: 'reminders', label: 'Reminders' },
  { value: 'social', label: 'Social' },
] as const;

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (m < 60) return `${Math.max(m, 1)} min ago`;
  if (m < 24 * 60) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
}

export default function Notifications() {
  const { notes } = useLearn();
  const [filter, setFilter] = React.useState<'all' | NoteType>('all');
  const shown = notes.filter((n) => filter === 'all' || n.type === filter);
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-item pb-section pt-item">
      <Stack.Screen
        options={{
          headerRight: () =>
            notes.some((n) => !n.read) ? (
              <Pressable onPress={markAllNotesRead} hitSlop={10} accessibilityRole="button">
                <Text variant="callout" className="font-medium text-brand-text">
                  Mark all read
                </Text>
              </Pressable>
            ) : null,
        }}
      />
      <View className="px-screen">
        <Chips options={FILTERS} value={filter} onChange={setFilter} />
      </View>
      {shown.length ? (
        shown.map((n) => (
          <Pressable key={n.id} onPress={() => markNoteRead(n.id)} accessibilityRole="button" className={cn('flex-row items-start gap-item px-screen py-3 active:bg-muted', !n.read && 'bg-primary/5')}>
            <View className="size-10 items-center justify-center rounded-full bg-muted">
              <Icon as={ICON[n.type]} size={18} className="text-foreground" />
            </View>
            <View className="min-w-0 flex-1 gap-line">
              <View className="flex-row items-center gap-group">
                <Text numberOfLines={1} className={cn('min-w-0 flex-1', n.read ? 'font-medium' : 'font-semibold')}>
                  {n.title}
                </Text>
                <Text variant="caption" className="text-muted-foreground">
                  {ago(n.at)}
                </Text>
              </View>
              <Text variant="callout" className="text-muted-foreground">
                {n.message}
              </Text>
            </View>
            {!n.read ? <View className="mt-2 size-2.5 rounded-full bg-primary" accessibilityLabel="Unread" /> : null}
          </Pressable>
        ))
      ) : (
        <Text className="py-section text-center text-muted-foreground">Nothing here yet.</Text>
      )}
    </ScrollView>
  );
}
