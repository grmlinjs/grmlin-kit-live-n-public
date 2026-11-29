import { router } from 'expo-router';
import { BookmarkIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { isSaved, useLearn } from '@/lib/learn/store';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

/** The bookmark: opens the "Save to a list" sheet. Filled when in any list. */
export function SaveButton({ courseId, onDark }: { courseId: string; onDark?: boolean }) {
  const learn = useLearn();
  const { colors } = useColorScheme();
  const saved = isSaved(learn, courseId);
  const color = onDark ? '#ffffff' : colors.foreground;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/save', params: { course: courseId } })}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Saved. Change lists' : 'Save to a list'}
      className={cn('size-11 items-center justify-center rounded-full', onDark ? 'bg-black/25 active:bg-black/40' : 'active:bg-muted')}>
      <Icon as={BookmarkIcon} size={22} color={saved ? colors.primary : color} fill={saved ? colors.primary : 'transparent'} />
    </Pressable>
  );
}
