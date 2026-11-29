import { Link } from 'expo-router';
import { SearchIcon, SearchXIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Panel, TabHeader } from '@/components/app/bits';
import { SessionArt } from '@/components/zen/session-art';
import { SessionRow } from '@/components/zen/session-row';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { CATEGORIES, categoryOf, SESSIONS } from '@/lib/zen/data';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export default function Explore() {
  const { colors } = useColorScheme();
  const [query, setQuery] = React.useState('');
  const q = query.trim().toLowerCase();
  const found = q
    ? SESSIONS.filter((s) => [s.title, s.narrator, s.subtitle, categoryOf(s).title].some((v) => v.toLowerCase().includes(q)))
    : SESSIONS;

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Explore" />
      <ScrollView contentContainerClassName="gap-section pb-section pt-item" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View className="px-screen">
          <View className="h-12 flex-row items-center gap-group rounded-full bg-muted px-item">
            <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Sessions, narrators, topics"
              placeholderTextColor={colors.mutedForeground}
              accessibilityLabel="Search sessions"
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

        {!q ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" contentContainerClassName="gap-group px-screen">
            {CATEGORIES.map((c) => {
              const n = SESSIONS.filter((s) => s.category === c.id).length;
              return (
                <Link key={c.id} href={`/category/${c.id}`} asChild>
                  <Pressable accessibilityRole="button" className="h-28 w-44 overflow-hidden rounded-card active:opacity-85">
                    <SessionArt category={c.id} seed={c.id} className="absolute inset-0" iconSize={26} showIcon={false} />
                    <View className="flex-1 justify-end p-item">
                      <Text className="font-semibold text-white">{c.title}</Text>
                      <Text variant="caption" className="text-white/80">
                        {n} session{n === 1 ? '' : 's'}
                      </Text>
                    </View>
                  </Pressable>
                </Link>
              );
            })}
          </ScrollView>
        ) : null}

        <View className="gap-group px-screen">
          <Text variant="subheading">{q ? `${found.length} found` : 'All sessions'}</Text>
          {found.length ? (
            <Panel>
              {found.map((s, i) => (
                <SessionRow key={s.id} s={s} first={i === 0} />
              ))}
            </Panel>
          ) : (
            <View className="items-center gap-item py-section">
              <Icon as={SearchXIcon} size={32} className="text-muted-foreground" />
              <Text className="text-center text-muted-foreground">Nothing matches “{query.trim()}”.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
