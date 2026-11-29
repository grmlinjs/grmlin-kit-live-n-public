import { Link } from 'expo-router';
import { SearchIcon, SearchXIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Panel, TabHeader } from '@/components/app/bits';
import { CourseArt } from '@/components/learn/course-art';
import { CourseRow } from '@/components/learn/course-row';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { CATEGORIES, COURSES, categoryOf, instructorOf, TOP_SEARCHES } from '@/lib/learn/data';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export default function Search() {
  const { colors } = useColorScheme();
  const [query, setQuery] = React.useState('');
  const q = query.trim().toLowerCase();
  const found = COURSES.filter((c) =>
    [c.title, c.summary, categoryOf(c).title, instructorOf(c).name].some((v) => v.toLowerCase().includes(q))
  );

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Search" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View className="h-12 flex-row items-center gap-group rounded-full bg-muted px-item">
          <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Courses, teachers, topics"
            placeholderTextColor={colors.mutedForeground}
            accessibilityLabel="Search courses"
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

        {!q ? (
          <>
            <View className="gap-item">
              <Text variant="callout" className="font-medium text-muted-foreground">
                Top searches
              </Text>
              <View className="flex-row flex-wrap gap-group">
                {TOP_SEARCHES.map((t) => (
                  <Pressable key={t} onPress={() => setQuery(t)} accessibilityRole="button" className="h-10 justify-center rounded-full border border-hairline border-border bg-card px-4 active:bg-muted">
                    <Text variant="callout" className="font-medium">
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View className="gap-item">
              <Text variant="callout" className="font-medium text-muted-foreground">
                Categories
              </Text>
              {CATEGORIES.map((c) => (
                <Link key={c.id} href={{ pathname: '/courses', params: { category: c.id } }} asChild>
                  <Pressable accessibilityRole="button" className="flex-row items-center gap-item active:opacity-70">
                    <CourseArt category={c.id} seed={c.id} className="size-14 rounded-2xl" iconSize={22} />
                    <View className="flex-1">
                      <Text variant="subheading">{c.title}</Text>
                      <Text variant="callout" className="text-muted-foreground">
                        {COURSES.filter((x) => x.category === c.id).length} courses
                      </Text>
                    </View>
                  </Pressable>
                </Link>
              ))}
            </View>
          </>
        ) : found.length ? (
          <View className="gap-group">
            <Text variant="subheading">{found.length} found</Text>
            <Panel>
              {found.map((c, i) => (
                <CourseRow key={c.id} c={c} first={i === 0} />
              ))}
            </Panel>
          </View>
        ) : (
          <View className="items-center gap-item py-section">
            <Icon as={SearchXIcon} size={32} className="text-muted-foreground" />
            <Text className="text-center text-muted-foreground">Nothing matches “{query.trim()}”.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
