import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { addAddress } from '@/lib/shoes/store';

const FIELDS = [
  { key: 'name', label: 'Name for it', placeholder: 'Home', auto: 'off' },
  { key: 'line', label: 'Street and number', placeholder: 'Flat 2, 14 Elm Row', auto: 'street-address' },
  { key: 'city', label: 'Town or city', placeholder: 'London', auto: 'off' },
  { key: 'postcode', label: 'Postcode', placeholder: 'N1 7AA', auto: 'postal-code' },
] as const;

export default function NewAddress() {
  const [v, setV] = React.useState({ name: '', line: '', city: '', postcode: '' });
  const ok = v.line.trim().length > 2 && v.city.trim().length > 1 && v.postcode.trim().length > 4;
  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            disabled={!ok}
            onPress={() => {
              addAddress({ name: v.name.trim() || 'Address', line: v.line.trim(), city: v.city.trim(), postcode: v.postcode.trim().toUpperCase() });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            }}>
            <Text>Save address</Text>
          </Button>
        </BottomBar>
      }>
      {FIELDS.map((f, i) => (
        <View key={f.key} className="gap-group">
          <Label nativeID={`a-${f.key}`}>{f.label}</Label>
          <Input
            aria-labelledby={`a-${f.key}`}
            value={v[f.key]}
            onChangeText={(t) => setV((x) => ({ ...x, [f.key]: t }))}
            placeholder={f.placeholder}
            autoComplete={f.auto}
            autoCapitalize={f.key === 'postcode' ? 'characters' : 'words'}
            autoFocus={i === 0}
          />
        </View>
      ))}
    </Screen>
  );
}
