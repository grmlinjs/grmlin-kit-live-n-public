import { Link } from 'expo-router';
import { BellIcon, PlayIcon } from 'lucide-react-native';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { HeaderIcon, SectionHeader, TabHeader } from '@/components/app/bits';
import { CourseArt } from '@/components/learn/course-art';
import { CourseRow } from '@/components/learn/course-row';
import { Rating } from '@/components/learn/rating';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { COURSES, courseById, courseSeconds, duration, instructorOf } from '@/lib/learn/data';
import { courseProgress, nextLesson } from '@/lib/learn/progress';
import { useLearn } from '@/lib/learn/store';
import { useProfile } from '@/lib/sample/profile';
import { useColorScheme } from '@/lib/useColorScheme';

export default function Discover() {
  const learn = useLearn();
  const profile = useProfile();
  const { colors } = useColorScheme();
  const { width } = useWindowDimensions();
  const unread = learn.notes.some((n) => !n.read);

  // Continue: the course you touched last that isn't finished.
  const going = Object.entries(learn.enrolled)
    .map(([id, e]) => ({ c: courseById(id)!, e }))
    .filter(({ c, e }) => c && courseProgress(c, e.lessonsDone).pct < 100)
    .sort((a, b) => Number(!!b.e.lastLessonId) - Number(!!a.e.lastLessonId) || b.e.enrolledAt.localeCompare(a.e.enrolledAt))[0];
  const next = going ? nextLesson(going.c, going.e.lessonsDone) : null;

  const featured = COURSES.filter((c) => c.featured);
  const popular = COURSES.filter((c) => c.popular).slice(0, 4);
  const tailored = COURSES.filter((c) => learn.interests.includes(c.category) && !learn.enrolled[c.id]);
  const cardW = Math.min(width - 64, 340);

  return (
    <View className="flex-1 bg-background">
      <TabHeader
        left={<Text variant="subheading">Hi {profile.name.split(' ')[0]}</Text>}
        right={<HeaderIcon icon={BellIcon} label="Notifications" href="/notifications" dot={unread} />}
      />
      <ScrollView contentContainerClassName="gap-section pb-section pt-group">
        <Text variant="title" className="px-screen">
          What will you{'\n'}learn today?
        </Text>

        {going && next ? (
          <View className="px-screen">
            <Link href={{ pathname: '/lesson', params: { course: going.c.id, lesson: next.id } }} asChild>
              <Pressable accessibilityRole="button" className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted">
                <CourseArt category={going.c.category} seed={going.c.id} className="size-16 rounded-2xl" />
                <View className="min-w-0 flex-1 gap-line">
                  <Text variant="caption" className="text-brand-text">
                    CONTINUE
                  </Text>
                  <Text numberOfLines={1} className="font-medium">
                    {next.title}
                  </Text>
                  <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
                    {going.c.title}
                  </Text>
                  <Progress value={courseProgress(going.c, going.e.lessonsDone).pct} className="mt-1 h-1.5" />
                </View>
                <View className="size-11 items-center justify-center rounded-full bg-primary">
                  <Icon as={PlayIcon} size={18} className="text-primary-foreground" fill={colors.primaryForeground} />
                </View>
              </Pressable>
            </Link>
          </View>
        ) : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" snapToInterval={cardW + 12} decelerationRate="fast" contentContainerClassName="gap-3 px-screen">
          {featured.map((c) => (
            <Link key={c.id} href={`/course/${c.id}`} asChild>
              <Pressable accessibilityRole="button" style={{ width: cardW }} className="h-52 overflow-hidden rounded-[24px] active:opacity-90">
                <CourseArt category={c.category} seed={c.id} className="absolute inset-0" iconSize={44} />
                <View className="flex-1 justify-between p-item">
                  <View className="self-end rounded-full bg-black/30 px-3 py-1">
                    <Text variant="micro" className="text-white">
                      FEATURED
                    </Text>
                  </View>
                  <View className="gap-line">
                    <Text className="font-display text-[22px] leading-7 text-white">{c.title}</Text>
                    <View className="flex-row items-center gap-group">
                      <Rating value={c.rating} light />
                      <Text variant="caption" className="text-white/85">
                        · {duration(courseSeconds(c))} · {instructorOf(c).name}
                      </Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            </Link>
          ))}
        </ScrollView>

        <View className="gap-group px-screen">
          <SectionHeader title="Popular" href="/courses" />
          {popular.map((c, i) => (
            <CourseRow key={c.id} c={c} first={i === 0} />
          ))}
        </View>

        {tailored.length ? (
          <View className="gap-item">
            <View className="px-screen">
              <SectionHeader title="Tailored for you" href="/courses" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" contentContainerClassName="gap-group px-screen">
              {tailored.map((c) => (
                <Link key={c.id} href={`/course/${c.id}`} asChild>
                  <Pressable accessibilityRole="button" className="w-40 gap-group active:opacity-80">
                    <CourseArt category={c.category} seed={c.id} className="h-52 rounded-card" iconSize={30} />
                    <View className="gap-line">
                      <Text numberOfLines={2} className="font-medium">
                        {c.title}
                      </Text>
                      <Rating value={c.rating} />
                    </View>
                  </Pressable>
                </Link>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
