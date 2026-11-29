import { Link, router, useLocalSearchParams } from 'expo-router';
import { BarChart3Icon, BookOpenIcon, CaptionsIcon, ChevronLeftIcon, FileTextIcon, PlayIcon } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseArt } from '@/components/learn/course-art';
import { Rating, Stars } from '@/components/learn/rating';
import { SaveButton } from '@/components/learn/save-button';
import { PersonAvatar } from '@/components/learn/person-avatar';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';
import { categoryOf, courseById, courseSeconds, duration, instructorOf, lessonsOf, reviewsFor } from '@/lib/learn/data';
import { courseProgress } from '@/lib/learn/progress';
import { enrol, useLearn } from '@/lib/learn/store';

function Detail({ icon, text }: { icon: typeof PlayIcon; text: string }) {
  return (
    <View className="flex-row items-center gap-item">
      <View className="size-11 items-center justify-center rounded-xl bg-muted">
        <Icon as={icon} size={18} className="text-foreground" />
      </View>
      <Text className="flex-1">{text}</Text>
    </View>
  );
}

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const learn = useLearn();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = React.useState('info');
  const c = courseById(id);
  if (!c) return null;
  const teacher = instructorOf(c);
  const e = learn.enrolled[c.id];
  const p = e ? courseProgress(c, e.lessonsDone) : null;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerClassName="pb-section">
        <CourseArt category={c.category} seed={c.id} className="h-72" iconSize={56} />
        <View className="-mt-6 gap-section rounded-t-[24px] bg-background px-screen pt-section">
          <View className="gap-group">
            <View className="flex-row flex-wrap gap-group">
              {[categoryOf(c).title, c.level, duration(courseSeconds(c))].map((x) => (
                <View key={x} className="rounded-full bg-primary/15 px-3 py-1">
                  <Text variant="caption" className="text-brand-text">
                    {x}
                  </Text>
                </View>
              ))}
            </View>
            <Text variant="title">{c.title}</Text>
            <Text className="text-muted-foreground">{c.summary}</Text>
          </View>

          <Link href={`/instructor/${teacher.id}`} asChild>
            <Pressable accessibilityRole="button" className="flex-row items-center gap-item active:opacity-70">
              <PersonAvatar name={teacher.name} />
              <View className="min-w-0 flex-1">
                <Text className="font-medium">{teacher.name}</Text>
                <Text variant="callout" className="text-muted-foreground">
                  {teacher.role}
                </Text>
              </View>
              <Rating value={c.rating} count={c.reviewCount} />
            </Pressable>
          </Link>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="info" className="flex-1">
                <Text>About</Text>
              </TabsTrigger>
              <TabsTrigger value="reviews" className="flex-1">
                <Text>Reviews</Text>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {tab === 'info' ? (
            <View className="gap-section">
              <View className="gap-item">
                <Detail icon={PlayIcon} text={`${lessonsOf(c).length} lessons · ${duration(courseSeconds(c))}`} />
                <Detail icon={BookOpenIcon} text={`${c.exercises.length} exercise${c.exercises.length === 1 ? '' : 's'}`} />
                <Detail icon={FileTextIcon} text={`${c.resources.length} resource${c.resources.length === 1 ? '' : 's'} to download`} />
                <Detail icon={CaptionsIcon} text="Subtitles: English, Spanish, French" />
                <Detail icon={BarChart3Icon} text={`Level: ${c.level}`} />
              </View>
              <View className="gap-group">
                <Text variant="subheading">What you&apos;ll learn</Text>
                <Text className="text-muted-foreground">{c.description}</Text>
              </View>
              <View className="gap-group">
                <Text variant="subheading">Lessons</Text>
                {c.units.map((u, i) => (
                  <Text key={u.id} className="text-muted-foreground">
                    {i + 1}. {u.title} · {u.lessons.length} lessons
                  </Text>
                ))}
              </View>
            </View>
          ) : (
            <View className="gap-section">
              {reviewsFor(c).map((r) => (
                <View key={r.name} className="gap-group">
                  <View className="flex-row items-center gap-group">
                    <PersonAvatar name={r.name} size="sm" />
                    <Text className="flex-1 font-medium">{r.name}</Text>
                    <Text variant="caption" className="text-muted-foreground">
                      {new Date(r.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                    </Text>
                  </View>
                  <Stars value={r.rating} />
                  <Text className="text-muted-foreground">{r.text}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <View className="absolute left-0 right-0 flex-row justify-between px-screen" style={{ top: insets.top + 8 }}>
        <Pressable onPress={() => router.back()} hitSlop={6} accessibilityRole="button" accessibilityLabel="Back" className="size-11 items-center justify-center rounded-full bg-black/25 active:bg-black/40">
          <Icon as={ChevronLeftIcon} size={24} className="text-white" />
        </Pressable>
        <SaveButton courseId={c.id} onDark />
      </View>

      <BottomBar>
        {e ? (
          <Button size="lg" onPress={() => router.push(`/learn/${c.id}`)}>
            <Text>{p!.pct === 100 ? 'Review the course' : p!.done ? `Continue · ${p!.pct}%` : 'Start the course'}</Text>
          </Button>
        ) : (
          <Button
            size="lg"
            onPress={() => {
              enrol(c.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.push(`/learn/${c.id}`);
            }}>
            <Text>Enrol for free</Text>
          </Button>
        )}
      </BottomBar>
    </View>
  );
}
