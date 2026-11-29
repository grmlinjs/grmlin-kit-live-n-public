import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as React from 'react';
import { View } from 'react-native';

import { Chips } from '@/components/app/chips';
import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { addAddress } from '@/lib/eats/store';

const LABELS = [
  { value: 'Home', label: 'Home' },
  { value: 'Work', label: 'Work' },
  { value: 'Other', label: 'Other' },
] as const;

export default function NewAddress() {
  const [label, setLabel] = React.useState<(typeof LABELS)[number]['value']>('Home');
  const [line, setLine] = React.useState('');
  const [city, setCity] = React.useState('');
  const ok = line.trim().length > 2 && city.trim().length > 1;

  return (
    <Screen
      footer={
        <BottomBar>
          <Button
            size="lg"
            disabled={!ok}
            onPress={() => {
              addAddress({ label, line: line.trim(), city: city.trim() });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              router.back();
            }}>
            <Text>Save address</Text>
          </Button>
        </BottomBar>
      }>
      <Chips options={LABELS} value={label} onChange={setLabel} />
      <View className="gap-group">
        <Label nativeID="addr-line">Street and number</Label>
        <Input aria-labelledby="addr-line" value={line} onChangeText={setLine} placeholder="Flat 2, 14 Elm Row" autoComplete="street-address" autoFocus />
      </View>
      <View className="gap-group">
        <Label nativeID="addr-city">Town and postcode</Label>
        <Input aria-labelledby="addr-city" value={city} onChangeText={setCity} placeholder="London N1 7AA" autoComplete="postal-code" />
      </View>
    </Screen>
  );
}
