import { Link, router, Stack, useLocalSearchParams } from 'expo-router';
import { CheckIcon, DownloadIcon, EllipsisIcon, PlayIcon } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import * as React from 'react';
import { Pressable, ScrollView, Share, View } from 'react-native';
import { useActionSheet } from '@expo/react-native-action-sheet';

import { Panel } from '@/components/app/bits';
import { CourseArt } from '@/components/learn/course-art';
import { PersonAvatar } from '@/components/learn/person-avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';
import { courseById, duration, instructorOf } from '@/lib/learn/data';
import { courseProgress, unitDone } from '@/lib/learn/progress';
import { leaveCourse, setExerciseDone, setLessonDone, setUnitDone, useLearn } from '@/lib/learn/store';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

export default function LearnCourse() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const learn = useLearn();
  const { colors, isDarkColorScheme } = useColorScheme();
  const { showActionSheetWithOptions } = useActionSheet();
  const [tab, setTab] = React.useState('content');
  const [askLeave, setAskLeave] = React.useState(false);
  const c = courseById(id);
  const e = learn.enrolled[id];
  if (!c || !e) return null;
  const p = courseProgress(c, e.lessonsDone);
  const teacher = instructorOf(c);

  function more() {
    const options = ['Share course', 'Course details', 'Leave course', 'Cancel'];
    showActionSheetWithOptions(
      { options, destructiveButtonIndex: 2, cancelButtonIndex: 3, tintColor: colors.foreground, containerStyle: { backgroundColor: colors.card }, userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light' },
      (i) => {
        if (i === 0) Share.share({ message: `I'm learning “${c!.title}” with ${teacher.name} on Grmlin Learn.` });
        if (i === 1) router.push(`/course/${c!.id}`);
        if (i === 2) setAskLeave(true);
      }
    );
  }

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section pb-section">
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable onPress={more} hitSlop={10} accessibilityRole="button" accessibilityLabel="More" className="px-1">
              <Icon as={EllipsisIcon} size={24} className="text-foreground" />
            </Pressable>
          ),
        }}
      />
      <View className="gap-item px-screen pt-item">
        <View className="flex-row items-center gap-item">
          <CourseArt category={c.category} seed={c.id} className="size-20 rounded-2xl" iconSize={28} />
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="heading">{c.title}</Text>
            <Link href={`/instructor/${teacher.id}`} asChild>
              <Pressable className="flex-row items-center gap-group">
                <PersonAvatar name={teacher.name} size="sm" />
                <Text variant="callout" className="text-muted-foreground">
                  {teacher.name}
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
        <View className="gap-group">
          <Progress value={p.pct} />
          <Text variant="callout" className="text-muted-foreground">
            {p.pct === 100 ? 'Finished. Well done!' : `${p.done} of ${p.total} lessons · ${p.pct}%`}
          </Text>
        </View>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="content" className="flex-1">
              <Text>Lessons</Text>
            </TabsTrigger>
            <TabsTrigger value="exercises" className="flex-1">
              <Text>Exercises</Text>
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex-1">
              <Text>Files</Text>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </View>

      {tab === 'content' ? (
        <View className="gap-section px-screen">
          {c.units.map((u, ui) => {
            const done = unitDone(u, e.lessonsDone);
            return (
              <View key={u.id} className="gap-group">
                <View className="flex-row items-center gap-item">
                  <View className={cn('size-11 items-center justify-center rounded-xl', done ? 'bg-primary' : 'bg-muted')}>
                    {done ? <Icon as={CheckIcon} size={18} className="text-primary-foreground" /> : <Text variant="callout" className="font-semibold">U{ui + 1}</Text>}
                  </View>
                  <Text variant="subheading" className="flex-1">
                    {u.title}
                  </Text>
                </View>
                <Panel>
                  {u.lessons.map((l, li) => {
                    const ok = e.lessonsDone.includes(l.id);
                    return (
                      <View key={l.id} className={cn('flex-row items-center gap-item py-3', li > 0 && 'border-t border-hairline border-border')}>
                        <Link href={{ pathname: '/lesson', params: { course: c.id, lesson: l.id } }} asChild>
                          <Pressable accessibilityRole="button" className="min-w-0 flex-1 flex-row items-center gap-item active:opacity-70">
                            <View className="size-11 items-center justify-center rounded-full bg-muted">
                              <Icon as={PlayIcon} size={16} className="text-foreground" fill={colors.foreground} />
                            </View>
                            <View className="min-w-0 flex-1">
                              <Text numberOfLines={1} className={cn('font-medium', ok && 'text-muted-foreground')}>
                                {l.title}
                              </Text>
                              <Text variant="caption" className="text-muted-foreground">
                                {duration(l.seconds)}
                              </Text>
                            </View>
                          </Pressable>
                        </Link>
                        <Pressable
                          onPress={() => {
                            Haptics.selectionAsync();
                            setLessonDone(c.id, l.id, !ok);
                          }}
                          hitSlop={10}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: ok }}
                          accessibilityLabel={`${l.title} done`}
                          className={cn('size-7 items-center justify-center rounded-full border-2', ok ? 'border-primary bg-primary' : 'border-border')}>
                          {ok ? <Icon as={CheckIcon} size={14} className="text-primary-foreground" /> : null}
                        </Pressable>
                      </View>
                    );
                  })}
                </Panel>
                <Button
                  variant={done ? 'secondary' : 'outline'}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    setUnitDone(c.id, u.lessons.map((l) => l.id), !done);
                  }}>
                  {done ? <Icon as={CheckIcon} className="text-secondary-foreground" /> : null}
                  <Text>{done ? `Unit ${ui + 1} done` : `Mark unit ${ui + 1} done`}</Text>
                </Button>
              </View>
            );
          })}
        </View>
      ) : tab === 'exercises' ? (
        <View className="gap-item px-screen">
          {c.exercises.map((x, i) => {
            const ok = e.exercisesDone.includes(x.id);
            return (
              <View key={x.id} className="gap-item rounded-card border border-hairline border-border bg-card p-item">
                <Link href={{ pathname: '/exercise', params: { course: c.id, id: x.id } }} asChild>
                  <Pressable accessibilityRole="button" className="gap-group active:opacity-70">
                    <View className="self-start rounded-full bg-primary/15 px-3 py-1">
                      <Text variant="caption" className="text-brand-text">
                        Exercise {i + 1}
                      </Text>
                    </View>
                    <Text variant="subheading">{x.title}</Text>
                    <Text numberOfLines={2} className="text-muted-foreground">
                      {x.brief}
                    </Text>
                  </Pressable>
                </Link>
                <Button variant={ok ? 'secondary' : 'default'} onPress={() => setExerciseDone(c.id, x.id, !ok)}>
                  {ok ? <Icon as={CheckIcon} className="text-secondary-foreground" /> : null}
                  <Text>{ok ? 'Done' : 'Mark as done'}</Text>
                </Button>
              </View>
            );
          })}
        </View>
      ) : (
        <View className="px-screen">
          <Panel>
            {c.resources.map((r, i) => (
              <Pressable
                key={r}
                onPress={() => Share.share({ message: `${c.title}: ${r}` })}
                accessibilityRole="button"
                className={cn('min-h-14 flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
                <Text className="flex-1">{r}</Text>
                <Icon as={DownloadIcon} size={18} className="text-muted-foreground" />
              </Pressable>
            ))}
          </Panel>
        </View>
      )}

      <AlertDialog open={askLeave} onOpenChange={setAskLeave}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave this course?</AlertDialogTitle>
            <AlertDialogDescription>It leaves My courses and your progress in it is cleared. You can enrol again any time.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive"
              onPress={() => {
                router.back();
                leaveCourse(c.id);
              }}>
              <Text className="text-destructive-foreground">Leave course</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScrollView>
  );
}
