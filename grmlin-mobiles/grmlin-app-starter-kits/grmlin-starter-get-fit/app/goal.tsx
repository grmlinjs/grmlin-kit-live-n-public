import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { formatWeight, parseWeight } from '@/lib/fit/logic';
import { setGoal, useFit } from '@/lib/fit/store';

export default function GoalScreen() {
  const { goal, unit } = useFit();
  const plain = (w10: number) => formatWeight(w10, unit, { suffix: false });
  const [start, setStart] = React.useState(plain(goal.startW10));
  const [target, setTarget] = React.useState(plain(goal.goalW10));
  const [why, setWhy] = React.useState(goal.why);
  const s = parseWeight(start, unit);
  const g = parseWeight(target, unit);
  const ok = !!s && !!g && g < s;

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            disabled={!ok}
            onPress={() => {
              if (!s || !g) return;
              setGoal({ ...goal, startW10: s, goalW10: g, why: why.trim() });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            }}>
            <Text>Save</Text>
          </Button>
        </BottomBar>
      }>
      <View className="flex-row gap-item">
        <View className="flex-1 gap-group">
          <Label nativeID="goal-start">Starting weight ({unit})</Label>
          <Input aria-labelledby="goal-start" value={start} onChangeText={setStart} keyboardType="decimal-pad" />
        </View>
        <View className="flex-1 gap-group">
          <Label nativeID="goal-goal">Goal weight ({unit})</Label>
          <Input aria-labelledby="goal-goal" value={target} onChangeText={setTarget} keyboardType="decimal-pad" />
        </View>
      </View>
      {s && g && g >= s ? (
        <Text variant="callout" className="-mt-item text-warning">
          Your goal should be under your starting weight.
        </Text>
      ) : null}
      <Text variant="callout" className="-mt-item text-muted-foreground">
        A steady pace is about half a kilo (one pound) a week. Slow and steady stays off.
      </Text>

      <View className="gap-group">
        <Label nativeID="goal-why">My why</Label>
        <Textarea aria-labelledby="goal-why" value={why} onChangeText={setWhy} placeholder="To feel strong, to keep up with my kids, for me." />
        <Text variant="callout" className="text-muted-foreground">
          The reason you started, in your own words. You&apos;ll see it on hard days.
        </Text>
      </View>
    </Screen>
  );
}
