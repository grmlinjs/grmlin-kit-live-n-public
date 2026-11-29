import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';

const MIN = 12;

export default function PasswordScreen() {
  const [current, setCurrent] = React.useState('');
  const [next, setNext] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const currentError = current ? null : 'Enter your current password.';
  const nextError =
    next.length < MIN ? `At least ${MIN} characters.` : next === current ? 'Pick a new password.' : null;

  function save() {
    setTried(true);
    if (currentError || nextError) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaved(true);
    setTimeout(() => router.back(), 900);
  }

  return (
    <Screen
      footer={
        <BottomBar aboveTabBar>
          <Button size="lg" onPress={save} disabled={saved}>
            {saved ? <Icon as={CheckIcon} className="text-primary-foreground" /> : null}
            <Text>{saved ? 'Password changed' : 'Change password'}</Text>
          </Button>
        </BottomBar>
      }>
      <View className="gap-item">
        <View className="gap-group">
          <Label nativeID="current">Current password</Label>
          <Input
            aria-labelledby="current"
            value={current}
            onChangeText={setCurrent}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            className={tried && currentError ? 'border-destructive' : undefined}
          />
          {tried && currentError ? (
            <Text variant="callout" className="text-destructive">
              {currentError}
            </Text>
          ) : null}
        </View>
        <View className="gap-group">
          <Label nativeID="next">New password</Label>
          <Input
            aria-labelledby="next"
            value={next}
            onChangeText={setNext}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            className={tried && nextError ? 'border-destructive' : undefined}
          />
          <Text variant="callout" className={tried && nextError ? 'text-destructive' : 'text-muted-foreground'}>
            {tried && nextError ? nextError : `At least ${MIN} characters. Other devices are signed out.`}
          </Text>
        </View>
      </View>
    </Screen>
  );
}
