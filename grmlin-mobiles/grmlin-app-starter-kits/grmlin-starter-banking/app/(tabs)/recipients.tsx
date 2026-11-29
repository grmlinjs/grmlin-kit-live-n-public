import { Link } from 'expo-router';
import { ChevronRightIcon, PlusIcon, SearchIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { PersonAvatar } from '@/components/bank/bank-icon';
import { HeaderIcon, TabHeader } from '@/components/bank/bits';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';
import type { Recipient } from '@/lib/bank/types';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

function PersonRow({ r, first }: { r: Recipient; first?: boolean }) {
  return (
    <Link href={`/recipient/${r.id}`} asChild>
      <Pressable accessibilityRole="button" className="min-h-16 flex-row items-center gap-item active:opacity-70">
        <PersonAvatar name={r.name} />
        <View className={cn('min-w-0 flex-1 flex-row items-center gap-group self-stretch py-3', !first && 'border-t border-hairline border-border')}>
          <View className="min-w-0 flex-1 gap-line">
            <Text numberOfLines={1} className="font-medium">
              {r.name}
            </Text>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {r.bank} · ending {r.accountNumber.slice(-4)}
            </Text>
          </View>
          <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
        </View>
      </Pressable>
    </Link>
  );
}

export default function Recipients() {
  const { recipients } = useBank();
  const { colors } = useColorScheme();
  const [query, setQuery] = React.useState('');
  const q = query.trim().toLowerCase();
  const found = q
    ? recipients.filter((r) =>
        [r.name, r.email, r.phone, r.accountNumber.slice(-4), r.bank].some((v) => v.toLowerCase().includes(q))
      )
    : recipients;
  const sorted = [...found].sort((a, b) => a.name.localeCompare(b.name));
  const recent = recipients.filter((r) => r.recent).slice(0, 8);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Recipients" right={<HeaderIcon icon={PlusIcon} label="Add a recipient" href="/recipient/add" />} />
      <ScrollView contentContainerClassName="gap-section pb-section pt-item" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View className="px-screen">
          <View className="h-12 flex-row items-center gap-group rounded-full bg-muted px-item">
            <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Name, email, phone or account"
              placeholderTextColor={colors.mutedForeground}
              accessibilityLabel="Search recipients"
              autoCorrect={false}
              returnKeyType="search"
              className="flex-1 text-foreground"
              style={{ fontFamily: FONTS.regular, fontSize: 16 }}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search">
                <Icon as={XIcon} size={18} className="text-muted-foreground" />
              </Pressable>
            ) : null}
          </View>
        </View>

        {!q && recent.length ? (
          <View className="gap-item">
            <Text variant="subheading" className="px-screen">
              Recent
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" contentContainerClassName="gap-item px-screen">
              {recent.map((r) => (
                <Link key={r.id} href={`/recipient/${r.id}`} asChild>
                  <Pressable accessibilityRole="button" className="w-20 items-center gap-group active:opacity-70">
                    <PersonAvatar name={r.name} size="lg" />
                    <Text variant="caption" numberOfLines={1} className="text-center">
                      {r.name.split(' ')[0]}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View className="gap-group px-screen">
          <Text variant="subheading">{q ? `${sorted.length} found` : 'Everyone'}</Text>
          {sorted.length ? (
            sorted.map((r, i) => <PersonRow key={r.id} r={r} first={i === 0} />)
          ) : (
            <View className="items-center gap-item py-section">
              <Text className="text-center text-muted-foreground">Nobody matches “{query.trim()}”.</Text>
              <Link href="/recipient/add" asChild>
                <Pressable className="rounded-full bg-muted px-item py-2.5 active:opacity-70">
                  <Text variant="callout" className="font-medium">
                    Add a new recipient
                  </Text>
                </Pressable>
              </Link>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
