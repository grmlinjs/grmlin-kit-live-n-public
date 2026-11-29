import { useLocalSearchParams } from 'expo-router';
import { CheckIcon, LightbulbIcon } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { View } from 'react-native';

import { PersonAvatar } from '@/components/learn/person-avatar';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { courseById, instructorOf } from '@/lib/learn/data';
import { setExerciseDone, useLearn } from '@/lib/learn/store';

const TIPS = ['Keep it small: one good attempt beats three rushed ones.', 'Note what you tried and what you would change next time.', 'Share it with someone and ask one question about it.'];

export default function ExerciseScreen() {
  const { course, id } = useLocalSearchParams<{ course: string; id: string }>();
  const learn = useLearn();
  const c = courseById(course)!;
  const i = c.exercises.findIndex((x) => x.id === id);
  const x = c.exercises[i];
  if (!x) return null;
  const ok = !!learn.enrolled[c.id]?.exercisesDone.includes(x.id);
  const teacher = instructorOf(c);

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            variant={ok ? 'secondary' : 'default'}
            onPress={() => {
              if (!ok) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              setExerciseDone(c.id, x.id, !ok);
            }}>
            {ok ? <Icon as={CheckIcon} className="text-secondary-foreground" /> : null}
            <Text>{ok ? 'Done' : 'Mark as done'}</Text>
          </Button>
        </BottomBar>
      }>
      <View className="gap-item">
        <View className="self-start rounded-full bg-primary/15 px-3 py-1">
          <Text variant="caption" className="text-brand-text">
            Exercise {i + 1} · {c.title}
          </Text>
        </View>
        <Text variant="title">{x.title}</Text>
        <View className="flex-row items-center gap-group">
          <PersonAvatar name={teacher.name} size="sm" />
          <Text variant="callout" className="text-muted-foreground">
            Set by {teacher.name}
          </Text>
        </View>
      </View>
      <Text>{x.brief}</Text>
      <View className="gap-item rounded-card bg-muted p-item">
        <View className="flex-row items-center gap-group">
          <Icon as={LightbulbIcon} size={18} className="text-brand-text" />
          <Text className="font-medium">Tips</Text>
        </View>
        {TIPS.map((t) => (
          <Text key={t} variant="callout" className="text-muted-foreground">
            • {t}
          </Text>
        ))}
      </View>
    </Screen>
  );
}
