import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';

import { Chips } from '@/components/app/chips';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { addOwnWords } from '@/lib/fit/store';
import type { Words } from '@/lib/fit/types';

const WHEN = [
  { value: 'everyday', label: 'Any day' },
  { value: 'hard', label: 'Hard days' },
  { value: 'win', label: 'After a win' },
] as const;

export default function NewWords() {
  const [text, setText] = React.useState('');
  const [kind, setKind] = React.useState<Words['kind']>('everyday');
  return (
    <Sheet title="My own words" description="Something you want to hear, in your voice. It pops up with the others.">
      <Textarea value={text} onChangeText={setText} placeholder="I'm proud of how far I've come." autoFocus maxLength={120} accessibilityLabel="Your words" />
      <Chips options={WHEN} value={kind} onChange={setKind} />
      <Button
        size="lg"
        disabled={!text.trim()}
        onPress={() => {
          addOwnWords(text, kind);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.back();
        }}>
        <Text>Save</Text>
      </Button>
    </Sheet>
  );
}
