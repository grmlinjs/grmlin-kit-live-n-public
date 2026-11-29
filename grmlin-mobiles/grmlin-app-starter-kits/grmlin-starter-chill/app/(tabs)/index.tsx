import { Link, router } from 'expo-router';
import { PlayIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { SectionHeader, TabHeader } from '@/components/app/bits';
import { GoalRing } from '@/components/zen/goal-ring';
import { SessionArt } from '@/components/zen/session-art';
import { SessionRow } from '@/components/zen/session-row';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { categoryOf, minutesOf, SESSIONS } from '@/lib/zen/data';
import { greeting, lastSevenDays, minutesToday, streak } from '@/lib/zen/stats';
import { useCalm } from '@/lib/zen/store';
import { initials, useProfile } from '@/lib/sample/profile';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

export default function Today() {
  const calm = useCalm();
  const profile = useProfile();
  const { colors } = useColorScheme();
  const now = new Date();
  const done = minutesToday(calm.history, now);
  const days = lastSevenDays(calm.history, now);
  const run = streak(calm.history, now);

  // Today's practice: something from what you said you wanted, that you
  // haven't just done. Changes each day.
  const pool = SESSIONS.filter((s) => calm.interests.includes(s.category));
  const pick = (pool.length ? pool : SESSIONS)[now.getDate() % (pool.length || SESSIONS.length)]!;
  const quick = SESSIONS.filter((s) => s.seconds <= 300);
  const fresh = SESSIONS.filter((s) => s.isNew);

  return (
    <View className="flex-1 bg-background">
      <TabHeader
        right={
          <Pressable onPress={() => router.navigate('/me')} accessibilityRole="button" accessibilityLabel="Profile">
            <Avatar alt={profile.name} className="size-10">
              {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
              <AvatarFallback>
                <Text variant="micro" className="text-muted-foreground">
                  {initials(profile.name)}
                </Text>
              </AvatarFallback>
            </Avatar>
          </Pressable>
        }
        left={
          <Text variant="caption" className="uppercase tracking-widest text-muted-foreground">
            {now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}
          </Text>
        }
      />
      <ScrollView contentContainerClassName="gap-section pb-section">
        <Text variant="title" className="px-screen">
          {greeting(now)},{'\n'}
          {profile.name.split(' ')[0]}
        </Text>

        <View className="mx-screen flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item">
          <GoalRing done={done} goal={calm.dailyGoalMinutes} />
          <View className="min-w-0 flex-1 gap-group">
            <Text className="font-medium">
              {done >= calm.dailyGoalMinutes ? 'Goal reached today' : `${calm.dailyGoalMinutes - done} min to your goal`}
            </Text>
            <View className="flex-row justify-between">
              {days.map((d, i) => (
                <View key={i} className="items-center gap-1">
                  <View className={cn('size-6 rounded-full', d.done ? 'bg-primary' : 'bg-muted', d.today && !d.done && 'border-2 border-primary')} />
                  <Text variant="micro" className="text-muted-foreground">
                    {d.label}
                  </Text>
                </View>
              ))}
            </View>
            <Text variant="caption" className="text-muted-foreground">
              {run ? `${run}-day streak` : 'Start a streak today'}
            </Text>
          </View>
        </View>

        <View className="gap-item px-screen">
          <SectionHeader title="Today's practice" />
          <Link href={`/session/${pick.id}`} asChild>
            <Pressable accessibilityRole="button" className="overflow-hidden rounded-[24px] active:opacity-90">
              <SessionArt category={pick.category} seed={pick.id} className="h-44" iconSize={40} />
              <View className="flex-row items-center gap-item bg-card p-item">
                <View className="size-12 items-center justify-center rounded-full bg-primary">
                  <Icon as={PlayIcon} size={20} className="text-primary-foreground" fill={colors.primaryForeground} />
                </View>
                <View className="min-w-0 flex-1 gap-line">
                  <Text variant="subheading" numberOfLines={1}>
                    {pick.title}
                  </Text>
                  <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
                    {categoryOf(pick).title} · {minutesOf(pick)} min · {pick.narrator}
                  </Text>
                </View>
              </View>
            </Pressable>
          </Link>
        </View>

        <View className="gap-item">
          <View className="px-screen">
            <SectionHeader title="Quick sessions" href="/explore" action="Explore" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" contentContainerClassName="gap-group px-screen">
            {quick.map((s) => (
              <Link key={s.id} href={`/session/${s.id}`} asChild>
                <Pressable accessibilityRole="button" className="w-36 gap-group active:opacity-80">
                  <SessionArt category={s.category} seed={s.id} className="h-48 rounded-card" iconSize={28} />
                  <View className="gap-line">
                    <Text numberOfLines={1} className="font-medium">
                      {s.title}
                    </Text>
                    <Text variant="caption" className="text-muted-foreground">
                      {minutesOf(s)} min{s.isNew ? ' · New' : ''}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            ))}
          </ScrollView>
        </View>

        <View className="gap-group px-screen">
          <SectionHeader title="New" />
          {fresh.map((s, i) => (
            <SessionRow key={s.id} s={s} first={i === 0} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
