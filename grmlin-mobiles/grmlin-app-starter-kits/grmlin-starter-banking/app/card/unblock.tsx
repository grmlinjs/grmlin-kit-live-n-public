import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import * as React from 'react';

import { Sheet } from '@/components/bank/sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

export default function UnblockSheet() {
  const [done, setDone] = React.useState(false);
  return (
    <Sheet
      title={done ? 'PIN unblocked' : 'Unblock your PIN?'}
      description={
        done
          ? 'Your card works again. Use your usual PIN at the next machine.'
          : "After 3 wrong PINs, your PIN is blocked and the card won't work at machines. Unblocking keeps the same PIN."
      }>
      {done ? (
        <Button size="lg" variant="secondary" onPress={() => router.back()}>
          <Text>Done</Text>
        </Button>
      ) : (
        <Button
          size="lg"
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setDone(true);
          }}>
          <Icon as={CheckIcon} className="text-primary-foreground" />
          <Text>Unblock now</Text>
        </Button>
      )}
    </Sheet>
  );
}
