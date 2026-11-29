import * as Haptics from 'expo-haptics';
import { HeartIcon, SparklesIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { AppState, Pressable, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { MOTIVATION_EVERY } from '@/lib/fit/logic';
import { cheer, dismissCheer, usePopup } from '@/lib/fit/motivation';
import { toggleSaved, useFit } from '@/lib/fit/store';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

const SHOW_FOR = 7000;

/**
 * Her words, sliding down over whatever screen she's on. One when she opens
 * the app, then now and then while it's open (Me → Pop-up words), and after
 * she logs something. Tap to close, or it goes by itself; the heart keeps it.
 */
export function MotivationHost() {
  const popup = usePopup();
  const { motivation, saved } = useFit();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();

  // One soon after opening, then on a timer while the app is in front.
  React.useEffect(() => {
    if (motivation === 'off') return;
    let active = AppState.currentState === 'active';
    const first = setTimeout(() => cheer('any'), 2500);
    const timer = setInterval(() => {
      if (active) cheer('any');
    }, MOTIVATION_EVERY[motivation]);
    const sub = AppState.addEventListener('change', (s) => {
      active = s === 'active';
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      sub.remove();
    };
  }, [motivation]);

  // Goes by itself after a few seconds.
  React.useEffect(() => {
    if (!popup) return;
    const t = setTimeout(dismissCheer, SHOW_FOR);
    return () => clearTimeout(t);
  }, [popup]);

  if (!popup) return null;
  const kept = saved.includes(popup.words.id);

  return (
    <View pointerEvents="box-none" className="absolute inset-x-0 top-0" style={{ paddingTop: insets.top + 8 }}>
      <Animated.View key={popup.key} entering={SlideInUp.springify().damping(18)} exiting={SlideOutUp.duration(220)} className="px-item">
        <Pressable
          onPress={dismissCheer}
          accessibilityRole="alert"
          accessibilityLabel={`${popup.words.text} Tap to close.`}
          className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card py-3 pl-item pr-group"
          style={{ shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
          <View className="size-10 items-center justify-center rounded-full bg-primary/15">
            <Icon as={SparklesIcon} size={20} className="text-brand-text" />
          </View>
          <Text variant="subheading" className="min-w-0 flex-1 font-display">
            {popup.words.text}
          </Text>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              toggleSaved(popup.words.id);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={kept ? 'Kept in My words. Tap to remove.' : 'Keep in My words'}
            className="size-10 items-center justify-center rounded-full active:bg-muted">
            <Icon as={HeartIcon} size={20} className={cn(kept ? 'text-destructive' : 'text-muted-foreground')} fill={kept ? colors.destructive : 'none'} />
          </Pressable>
          <Icon as={XIcon} size={16} className="text-muted-foreground" />
        </Pressable>
      </Animated.View>
    </View>
  );
}
