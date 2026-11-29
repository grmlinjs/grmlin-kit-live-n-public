import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';

import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { createList, renameList, toggleInList, useLearn } from '@/lib/learn/store';

// New list (optionally with a course in it), or rename one.
export default function ListNew() {
  const { rename, course } = useLocalSearchParams<{ rename?: string; course?: string }>();
  const { lists } = useLearn();
  const existing = lists.find((l) => l.id === rename);
  const [name, setName] = React.useState(existing?.name ?? '');
  const taken = lists.some((l) => l.id !== rename && l.name.toLowerCase() === name.trim().toLowerCase());

  function save() {
    if (!name.trim() || taken) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (existing) renameList(existing.id, name);
    else {
      const id = createList(name);
      if (course) toggleInList(id, course);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  return (
    <Sheet title={existing ? 'Rename list' : 'New list'} description={existing ? undefined : 'Group courses you want to come back to.'}>
      <Input value={name} onChangeText={setName} placeholder="Weekend projects" autoFocus onSubmitEditing={save} returnKeyType="done" accessibilityLabel="List name" className={taken ? 'border-destructive' : undefined} />
      {taken ? (
        <Text variant="callout" className="-mt-item text-destructive">
          You already have a list with that name.
        </Text>
      ) : null}
      <Button size="lg" onPress={save} disabled={!name.trim()}>
        <Text>{existing ? 'Save' : 'Create list'}</Text>
      </Button>
    </Sheet>
  );
}
