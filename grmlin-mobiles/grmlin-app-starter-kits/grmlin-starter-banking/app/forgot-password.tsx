import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { MailCheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { AuthField } from '@/components/bank/auth-field';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const error = EMAIL.test(email.trim()) ? null : "That doesn't look like an email address.";

  if (sent)
    return (
      <Screen>
        <View className="items-center gap-item pt-section">
          <View className="size-20 items-center justify-center rounded-full bg-primary/15">
            <Icon as={MailCheckIcon} size={34} className="text-brand-text" />
          </View>
          <Text variant="title" className="text-center">
            Check your email
          </Text>
          {/* The same answer whether or not the email has an account (Grmlin's rule 15). */}
          <Text className="text-center text-muted-foreground">
            If {email.trim()} has an account, a link to reset the password is on its way. It works for an hour.
          </Text>
        </View>
        <Button size="lg" variant="secondary" onPress={() => router.back()}>
          <Text>Back to sign in</Text>
        </Button>
      </Screen>
    );

  return (
    <Screen>
      <View className="gap-group">
        <Text variant="title">Reset your password</Text>
        <Text className="text-muted-foreground">We&apos;ll email you a link to choose a new one.</Text>
      </View>
      <AuthField id="email" label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" error={tried ? error : null} />
      <Button
        size="lg"
        onPress={() => {
          setTried(true);
          if (error) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setSent(true);
        }}>
        <Text>Email me a link</Text>
      </Button>
    </Screen>
  );
}
