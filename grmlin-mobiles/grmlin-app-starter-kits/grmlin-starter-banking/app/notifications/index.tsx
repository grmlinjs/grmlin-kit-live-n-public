import { Stack } from 'expo-router';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { IconTile } from '@/components/bank/bank-icon';
import { Chips } from '@/components/bank/chips';
import { Text } from '@/components/ui/text';
import { timeLabel } from '@/lib/bank/dates';
import { markAllRead, markRead, useBank } from '@/lib/bank/store';
import type { NotificationType } from '@/lib/bank/types';
import { cn } from '@/lib/utils';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'transactions', label: 'Spending' },
  { value: 'transfers', label: 'Transfers' },
  { value: 'payments', label: 'Payments' },
  { value: 'security', label: 'Security' },
  { value: 'account', label: 'Account' },
] as const;

export default function Notifications() {
  const { notifications } = useBank();
  const [filter, setFilter] = React.useState<'all' | NotificationType>('all');
  const shown = notifications.filter((n) => filter === 'all' || n.type === filter);
  const unread = shown.some((n) => !n.read);

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-item pb-section pt-item">
      <Stack.Screen
        options={{
          headerRight: () =>
            unread ? (
              <Pressable onPress={() => markAllRead(filter === 'all' ? undefined : filter)} hitSlop={10} accessibilityRole="button">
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
          <Pressable
            key={n.id}
            onPress={() => markRead(n.id)}
            accessibilityRole="button"
            accessibilityHint={n.read ? undefined : 'Marks it read'}
            className={cn('flex-row items-start gap-item px-screen py-3 active:bg-muted', !n.read && 'bg-primary/5')}>
            <IconTile icon={n.icon} size="sm" />
            <View className="min-w-0 flex-1 gap-line">
              <View className="flex-row items-center gap-group">
                <Text numberOfLines={1} className={cn('min-w-0 flex-1', n.read ? 'font-medium' : 'font-semibold')}>
                  {n.title}
                </Text>
                <Text variant="caption" className="text-muted-foreground">
                  {timeLabel(n.at)}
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
