import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import * as React from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AuthField } from '@/components/app/auth-field';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { passwordStrength } from '@/lib/password';
import { signUp } from '@/lib/learn/store';
import { APP_LINKS } from '@/lib/sample/app';
import { updateProfile } from '@/lib/sample/profile';
import { cn } from '@/lib/utils';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BAR = ['bg-destructive', 'bg-destructive', 'bg-warning', 'bg-info', 'bg-success'];

export default function SignUp() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const strength = passwordStrength(password);

  const errors = {
    name: name.trim() ? null : 'Enter your name.',
    email: EMAIL.test(email.trim()) ? null : "That doesn't look like an email address.",
    password: strength.ok ? null : `Too weak. ${strength.hint}.`,
    confirm: confirm === password ? null : "The passwords don't match.",
  };

  function submit() {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setBusy(true);
    setTimeout(() => {
      updateProfile({ name: name.trim(), email: email.trim().toLowerCase() });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      signUp(); // a new account: onboarding comes next
    }, 900);
  }

  return (
    <Screen>
      <View className="gap-group">
        <Text variant="title">Create your account</Text>
        <Text className="text-muted-foreground">It takes about a minute.</Text>
      </View>
      <View className="gap-item">
        <AuthField id="name" label="Your name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" textContentType="name" error={tried ? errors.name : null} />
        <AuthField id="email" label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" error={tried ? errors.email : null} />
        <AuthField
          id="password"
          label="Password"
          value={password}
          onChangeText={setPassword}
          password
          autoComplete="new-password"
          textContentType="newPassword"
          error={tried ? errors.password : null}
          hint={
            password ? (
              <View className="gap-group">
                <View className="flex-row gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <View key={i} className={cn('h-1 flex-1 rounded-full', i <= strength.score ? BAR[strength.score] : 'bg-muted')} />
                  ))}
                </View>
                <Text variant="callout" className="text-muted-foreground">
                  {strength.label}: {strength.hint}
                </Text>
              </View>
            ) : (
              <Text variant="callout" className="text-muted-foreground">
                At least 12 characters.
              </Text>
            )
          }
        />
        <AuthField id="confirm" label="Password again" value={confirm} onChangeText={setConfirm} password autoComplete="new-password" textContentType="newPassword" error={tried ? errors.confirm : null} />
      </View>
      <View className="gap-item">
        <Button size="lg" onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator /> : <Text>Create account</Text>}
        </Button>
        <Text variant="callout" className="text-center text-muted-foreground">
          By creating an account you agree to the{' '}
          <Text variant="callout" className="font-medium text-brand-text" onPress={() => WebBrowser.openBrowserAsync(APP_LINKS.terms)}>
            terms
          </Text>
          .
        </Text>
      </View>
    </Screen>
  );
}
