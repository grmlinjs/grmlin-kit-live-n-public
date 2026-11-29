import { AwardIcon, BookOpenIcon, ClockIcon, FlameIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { courseById } from '@/lib/learn/data';
import { courseProgress, learningStreak } from '@/lib/learn/progress';
import { useLearn } from '@/lib/learn/store';
import { cn } from '@/lib/utils';

function Card({ icon, value, label }: { icon: typeof FlameIcon; value: string | number; label: string }) {
  return (
    <View className="w-[48%] gap-group rounded-card border border-hairline border-border bg-card p-item">
      <Icon as={icon} size={20} className="text-brand-text" />
      <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text variant="callout" className="text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}

export default function Analytics() {
  const learn = useLearn();
  const courses = Object.entries(learn.enrolled)
    .map(([id, e]) => ({ c: courseById(id)!, p: courseProgress(courseById(id)!, e.lessonsDone) }))
    .filter((x) => x.c);
  const lessons = Object.values(learn.enrolled).reduce((a, e) => a + e.lessonsDone.length, 0);
  const hours = Math.round(learn.activity.reduce((a, x) => a + x.seconds, 0) / 360) / 10;

  // Minutes per day, last 7 days.
  const now = new Date();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    const next = new Date(d.getTime() + 86_400_000);
    const mins = Math.round(learn.activity.filter((a) => new Date(a.at) >= d && new Date(a.at) < next).reduce((s, a) => s + a.seconds, 0) / 60);
    return { label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), mins, today: i === 6 };
  });
  const max = Math.max(10, ...week.map((w) => w.mins));

  return (
    <Screen>
      <View className="flex-row flex-wrap justify-between gap-y-item">
        <Card icon={FlameIcon} value={learningStreak(learn.activity)} label="Day streak" />
        <Card icon={ClockIcon} value={`${hours}h`} label="Learning time" />
        <Card icon={BookOpenIcon} value={lessons} label="Lessons done" />
        <Card icon={AwardIcon} value={courses.filter((x) => x.p.pct === 100).length} label="Courses finished" />
      </View>

      <View className="gap-group">
        <Text variant="subheading">This week</Text>
        <Panel className="py-item">
          <View className="h-32 flex-row items-end gap-2.5">
            {week.map((w, i) => (
              <View key={i} className="flex-1 items-center gap-1">
                <View className={cn('w-full rounded-full', w.today ? 'bg-primary' : 'bg-muted')} style={{ height: Math.max(6, (w.mins / max) * 100) }} />
                <Text variant="micro" className="text-muted-foreground">
                  {w.label}
                </Text>
              </View>
            ))}
          </View>
        </Panel>
      </View>

      <View className="gap-group">
        <Text variant="subheading">Your courses</Text>
        {courses.length ? (
          <Panel className="gap-item py-item">
            {courses.map(({ c, p }) => (
              <View key={c.id} className="gap-group">
                <View className="flex-row justify-between gap-item">
                  <Text variant="callout" numberOfLines={1} className="flex-1 text-muted-foreground">
                    {c.title}
                  </Text>
                  <Text variant="callout" className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
                    {p.pct}%
                  </Text>
                </View>
                <Progress value={p.pct} className="h-1.5" />
              </View>
            ))}
          </Panel>
        ) : (
          <Text className="text-muted-foreground">Enrol in a course to see your progress here.</Text>
        )}
      </View>
    </Screen>
  );
}
