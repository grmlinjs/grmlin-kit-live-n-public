import { Link, router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { CourseArt } from '@/components/learn/course-art';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { courseById, instructorOf } from '@/lib/learn/data';
import { courseProgress } from '@/lib/learn/progress';
import { useLearn } from '@/lib/learn/store';

export default function Learning() {
  const { enrolled } = useLearn();
  const list = Object.entries(enrolled)
    .map(([id, e]) => ({ c: courseById(id)!, e }))
    .filter((x) => x.c)
    .map((x) => ({ ...x, p: courseProgress(x.c, x.e.lessonsDone) }))
    // Unfinished first, most progress first; finished at the end.
    .sort((a, b) => Number(a.p.pct === 100) - Number(b.p.pct === 100) || b.p.pct - a.p.pct);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="My courses" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {list.length ? (
          list.map(({ c, p }) => (
            <Link key={c.id} href={`/learn/${c.id}`} asChild>
              <Pressable accessibilityRole="button" className="gap-item active:opacity-85">
                <View className="overflow-hidden rounded-[24px]">
                  <CourseArt category={c.category} seed={c.id} className="h-48" iconSize={40} />
                  <View className="absolute bottom-2 left-2 right-2 flex-row items-center gap-group rounded-full bg-card/95 px-item py-2">
                    {p.pct === 100 ? (
                      <>
                        <Icon as={CheckIcon} size={16} className="text-brand-text" />
                        <Text variant="callout" className="flex-1 font-medium text-brand-text">
                          Finished
                        </Text>
                      </>
                    ) : (
                      <>
                        <Progress value={p.pct} className="h-1.5 flex-1" />
                        <Text variant="caption" style={{ fontVariant: ['tabular-nums'] }}>
                          {p.pct}%
                        </Text>
                      </>
                    )}
                  </View>
                </View>
                <View className="gap-line">
                  <Text variant="heading">{c.title}</Text>
                  <Text variant="callout" className="text-muted-foreground">
                    {instructorOf(c).name} · {p.done} of {p.total} lessons
                  </Text>
                </View>
              </Pressable>
            </Link>
          ))
        ) : (
          <View className="items-center gap-item py-section">
            <Text variant="subheading">No courses yet</Text>
            <Text className="text-center text-muted-foreground">Find one you like and tap Enrol. It shows up here with your progress.</Text>
            <Button onPress={() => router.navigate('/')}>
              <Text>Discover courses</Text>
            </Button>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
