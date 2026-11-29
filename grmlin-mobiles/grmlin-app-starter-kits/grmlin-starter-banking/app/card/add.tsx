import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { useWindowDimensions, View } from 'react-native';

import { brandFromNumber, CardVisual } from '@/components/bank/card-visual';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { expiryValid, formatCardNumber, formatExpiry, luhnValid } from '@/lib/bank/card-number';
import { addCard } from '@/lib/bank/store';
import { useProfile } from '@/lib/sample/profile';

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <View className="min-w-0 flex-1 gap-group">
      <Label nativeID={id}>{label}</Label>
      {children}
      {error ? (
        <Text variant="callout" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export default function AddCard() {
  const profile = useProfile();
  const { width } = useWindowDimensions();
  const [number, setNumber] = React.useState('');
  const [holder, setHolder] = React.useState(profile.name);
  const [expiry, setExpiry] = React.useState('');
  const [cvv, setCvv] = React.useState('');
  const [billing, setBilling] = React.useState('');
  const [tried, setTried] = React.useState(false);

  const digits = number.replace(/\D/g, '');
  const brand = brandFromNumber(digits);
  const errors = {
    number: luhnValid(digits) ? null : digits ? "That card number isn't valid. Check the digits." : 'Enter the card number.',
    holder: holder.trim() ? null : 'Enter the name on the card.',
    expiry: expiryValid(expiry) ? null : expiry ? 'Use MM/YY, and a date in the future.' : 'Enter the expiry date.',
    cvv: /^\d{3,4}$/.test(cvv) ? null : 'The 3 or 4 digits on the back.',
  };
  const ok = !Object.values(errors).some(Boolean);
  const show = (k: keyof typeof errors) => (tried ? errors[k] : null);

  function save() {
    setTried(true);
    if (!ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    const id = addCard({
      brand,
      type: 'Debit',
      holder: holder.trim(),
      number: digits,
      expiry,
      cvv,
      billing: billing.trim(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.dismiss();
    router.navigate({ pathname: '/cards', params: { card: id } });
  }

  return (
    <Screen
      footer={
        <BottomBar>
          <Button size="lg" onPress={save}>
            <Text>Add card</Text>
          </Button>
        </BottomBar>
      }>
      <View className="items-center">
        <CardVisual card={{ brand, tone: 'green', number: digits, expiry, type: 'Debit' }} width={Math.min(width - 48, 320)} />
      </View>
      <View className="gap-item">
        <Field id="number" label="Card number" error={show('number')}>
          <Input
            aria-labelledby="number"
            value={formatCardNumber(number)}
            onChangeText={setNumber}
            keyboardType="number-pad"
            autoComplete="cc-number"
            textContentType="creditCardNumber"
            placeholder="1234 5678 9012 3456"
            maxLength={23}
            className={show('number') ? 'border-destructive' : undefined}
          />
        </Field>
        <Field id="holder" label="Name on card" error={show('holder')}>
          <Input aria-labelledby="holder" value={holder} onChangeText={setHolder} autoComplete="cc-name" textContentType="name" />
        </Field>
        <View className="flex-row gap-item">
          <Field id="expiry" label="Expiry" error={show('expiry')}>
            <Input
              aria-labelledby="expiry"
              value={expiry}
              onChangeText={(t) => setExpiry(formatExpiry(t))}
              keyboardType="number-pad"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              maxLength={5}
              className={show('expiry') ? 'border-destructive' : undefined}
            />
          </Field>
          <Field id="cvv" label="Security code" error={show('cvv')}>
            <Input
              aria-labelledby="cvv"
              value={cvv}
              onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 4))}
              keyboardType="number-pad"
              autoComplete="cc-csc"
              secureTextEntry
              placeholder="123"
              className={show('cvv') ? 'border-destructive' : undefined}
            />
          </Field>
        </View>
        <Field id="billing" label="Billing address (optional)">
          <Input aria-labelledby="billing" value={billing} onChangeText={setBilling} autoComplete="street-address" placeholder="21 Baker Street, London" />
        </Field>
        <Text variant="callout" className="text-muted-foreground">
          Try 4242 4242 4242 4242 with any future date to see a card added.
        </Text>
      </View>
    </Screen>
  );
}
