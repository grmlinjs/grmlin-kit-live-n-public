import * as Haptics from 'expo-haptics';
import { Link } from 'expo-router';
import * as React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { AuthField } from '@/components/bank/auth-field';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { signIn } from '@/lib/bank/store';
import { useProfile } from '@/lib/sample/profile';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// UI only: any valid email and an 8+ character password signs in. Connect
// your server here (Better Auth's Expo plugin, for a Grmlin backend).
export default function SignIn() {
  const profile = useProfile();
  const [email, setEmail] = React.useState(profile.email);
  const [password, setPassword] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const errors = {
    email: EMAIL.test(email.trim()) ? null : 'Enter the email you signed up with.',
    password: password.length >= 8 ? null : 'Enter your password.',
  };

  function submit() {
    setTried(true);
    if (errors.email || errors.password) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setBusy(true);
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      signIn();
    }, 900);
  }

  return (
    <Screen>
      <View className="gap-group">
        <Text variant="title">Welcome back</Text>
        <Text className="text-muted-foreground">Sign in to your account.</Text>
      </View>
      <View className="gap-item">
        <AuthField id="email" label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="username" error={tried ? errors.email : null} />
        <AuthField id="password" label="Password" value={password} onChangeText={setPassword} password autoComplete="current-password" textContentType="password" onSubmitEditing={submit} error={tried ? errors.password : null} />
        <Link href="/forgot-password" asChild>
          <Pressable hitSlop={8} className="self-start">
            <Text variant="callout" className="font-medium text-brand-text">
              Forgot your password?
            </Text>
          </Pressable>
        </Link>
      </View>
      <Button size="lg" onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator /> : <Text>Sign in</Text>}
      </Button>
      <Link href="/sign-up" asChild>
        <Pressable className="items-center py-2">
          <Text variant="callout" className="text-muted-foreground">
            New here? <Text variant="callout" className="font-medium text-brand-text">Create an account</Text>
          </Text>
        </Pressable>
      </Link>
    </Screen>
  );
}
