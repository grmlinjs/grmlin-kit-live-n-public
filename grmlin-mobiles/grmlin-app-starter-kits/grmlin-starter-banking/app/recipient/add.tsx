import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { addRecipient } from '@/lib/bank/store';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AddRecipient() {
  const [v, setV] = React.useState({ first: '', last: '', email: '', bank: '', account: '', routing: '' });
  const [tried, setTried] = React.useState(false);
  const set = (k: keyof typeof v) => (t: string) => setV((x) => ({ ...x, [k]: t }));

  const errors: Partial<Record<keyof typeof v, string>> = {
    ...(!v.first.trim() ? { first: 'Enter their first name.' } : {}),
    ...(!v.last.trim() ? { last: 'Enter their last name.' } : {}),
    ...(v.email && !EMAIL.test(v.email.trim()) ? { email: "That doesn't look like an email address." } : {}),
    ...(!/^\d{6,17}$/.test(v.account) ? { account: 'Account numbers are 6 to 17 digits.' } : {}),
    ...(!/^\d{9}$/.test(v.routing) ? { routing: 'Routing numbers are 9 digits.' } : {}),
  };

  function save() {
    setTried(true);
    if (Object.keys(errors).length) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const id = addRecipient({
      name: `${v.first.trim()} ${v.last.trim()}`,
      bank: v.bank.trim() || 'Bank',
      accountNumber: v.account,
      routing: v.routing,
      accountType: 'Checking',
      email: v.email.trim().toLowerCase(),
      phone: '',
      address: '',
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.dismiss();
    router.push(`/recipient/${id}`);
  }

  const field = (k: keyof typeof v, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <View className="min-w-0 flex-1 gap-group">
      <Label nativeID={k}>{label}</Label>
      <Input aria-labelledby={k} value={v[k]} onChangeText={set(k)} className={tried && errors[k] ? 'border-destructive' : undefined} {...props} />
      {tried && errors[k] ? (
        <Text variant="callout" className="text-destructive">
          {errors[k]}
        </Text>
      ) : null}
    </View>
  );

  return (
    <Screen
      footer={
        <BottomBar>
          <Button size="lg" onPress={save}>
            <Text>Save recipient</Text>
          </Button>
        </BottomBar>
      }>
      <View className="gap-item">
        <Text variant="subheading">Who are they?</Text>
        <View className="flex-row gap-item">
          {field('first', 'First name', { autoComplete: 'given-name', textContentType: 'givenName' })}
          {field('last', 'Last name', { autoComplete: 'family-name', textContentType: 'familyName' })}
        </View>
        {field('email', 'Email (optional)', { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email' })}
      </View>
      <View className="gap-item">
        <Text variant="subheading">Their bank account</Text>
        {field('bank', 'Bank name (optional)')}
        {field('account', 'Account number', { keyboardType: 'number-pad' })}
        {field('routing', 'Routing number', { keyboardType: 'number-pad', placeholder: '9 digits' })}
      </View>
    </Screen>
  );
}
