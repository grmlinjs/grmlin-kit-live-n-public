import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, ClockIcon, FlameIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatTile } from '@/components/zen/stat-tile';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { SOUNDS, useChime, useMeditationAudio } from '@/lib/zen/sounds';
import { streak } from '@/lib/zen/stats';
import { recordSession, useCalm } from '@/lib/zen/store';

export default function Complete() {
  const { title, seconds = '0', sessionId } = useLocalSearchParams<{ title?: string; seconds?: string; sessionId?: string }>();
  const calm = useCalm();
  const insets = useSafeAreaInsets();
  useMeditationAudio();
  const chime = useChime(SOUNDS.done);
  const recorded = React.useRef(false);
  const secs = Number(seconds);

  // Count it once (it adds to today's minutes and the streak), and chime.
  React.useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    recordSession({ title: title ?? 'Session', seconds: secs, sessionId });
    chime();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View className="flex-1 justify-between bg-background px-screen" style={{ paddingTop: insets.top + 48, paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
      <Animated.View entering={ZoomIn.duration(450)} className="items-center gap-section">
        <View className="size-20 items-center justify-center rounded-full bg-primary">
          <Icon as={CheckIcon} size={38} className="text-primary-foreground" strokeWidth={2.5} />
        </View>
        <View className="items-center gap-group">
          <Text variant="title">Well done</Text>
          <Text className="text-center text-muted-foreground">You finished {title ? `“${title}”` : 'your session'}.</Text>
        </View>
        <View className="flex-row gap-group self-stretch">
          <StatTile icon={ClockIcon} value={Math.round(secs / 60)} label="Minutes" />
          <StatTile icon={FlameIcon} value={streak(calm.history)} label="Day streak" />
        </View>
      </Animated.View>
      <Button size="lg" onPress={() => router.dismissTo('/')}>
        <Text>Done</Text>
      </Button>
    </View>
  );
}
