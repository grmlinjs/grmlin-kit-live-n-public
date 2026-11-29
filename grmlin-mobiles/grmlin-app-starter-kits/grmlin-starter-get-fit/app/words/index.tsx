import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { HeartIcon, PlusIcon } from 'lucide-react-native';
import * as React from 'react';
import { Alert, Pressable, View } from 'react-native';

import { HeaderIcon, Panel } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { allWords, removeOwnWords, toggleSaved, useFit } from '@/lib/fit/store';
import type { Words } from '@/lib/fit/types';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

const SHOW = [
  { value: 'kept', label: 'Kept' },
  { value: 'mine', label: 'Mine' },
  { value: 'everyday', label: 'Every day' },
  { value: 'hard', label: 'Hard days' },
  { value: 'win', label: 'Wins' },
] as const;

// Every message the app can pop up. The heart keeps one; "Mine" are hers.
export default function MyWords() {
  const fit = useFit();
  const { colors } = useColorScheme();
  const [show, setShow] = React.useState<(typeof SHOW)[number]['value']>('kept');
  const all = allWords(fit);
  const list = all.filter((w) => (show === 'kept' ? fit.saved.includes(w.id) : show === 'mine' ? w.own : w.kind === show));

  return (
    <Screen>
      <Stack.Screen options={{ headerRight: () => <HeaderIcon icon={PlusIcon} label="Add my own words" href="/words/new" /> }} />
      <Chips options={SHOW} value={show} onChange={setShow} />
      {list.length ? (
        <Panel>
          {list.map((w, i) => (
            <Row key={w.id} words={w} first={i === 0} kept={fit.saved.includes(w.id)} fill={colors.destructive} />
          ))}
        </Panel>
      ) : (
        <View className="items-center gap-group py-section">
          <Text className="font-medium">{show === 'mine' ? 'Nothing of your own yet' : 'Nothing kept yet'}</Text>
          <Text variant="callout" className="text-center text-muted-foreground">
            {show === 'mine' ? 'Tap + to write something you want to hear.' : 'Tap the heart on a pop-up to keep it here.'}
          </Text>
        </View>
      )}
    </Screen>
  );
}

function Row({ words, first, kept, fill }: { words: Words; first: boolean; kept: boolean; fill: string }) {
  return (
    <Pressable
      onLongPress={
        words.own
          ? () =>
              Alert.alert('Delete these words?', words.text, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => removeOwnWords(words.id) },
              ])
          : undefined
      }
      className={cn('min-h-14 flex-row items-center gap-item py-3', !first && 'border-t border-hairline border-border')}>
      <Text className="min-w-0 flex-1">{words.text}</Text>
      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          toggleSaved(words.id);
        }}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={kept ? 'Kept. Tap to remove.' : 'Keep'}
        className="size-10 items-center justify-center rounded-full active:bg-muted">
        <Icon as={HeartIcon} size={20} className={kept ? 'text-destructive' : 'text-muted-foreground'} fill={kept ? fill : 'none'} />
      </Pressable>
    </Pressable>
  );
}
