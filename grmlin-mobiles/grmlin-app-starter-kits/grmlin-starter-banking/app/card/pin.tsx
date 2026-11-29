import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { EyeIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { Sheet } from '@/components/bank/sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';

export default function PinSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const card = useBank().cards.find((c) => c.id === id);
  const [shown, setShown] = React.useState(false);

  // Hide it again after 10 seconds, so it isn't left on screen.
  React.useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setShown(false), 10_000);
    return () => clearTimeout(t);
  }, [shown]);

  if (!card) return null;
  return (
    <Sheet title="Your PIN" description={`For the card ending ${card.number.slice(-4)}. Make sure nobody is watching.`}>
      <View className="flex-row justify-center gap-item">
        {card.pin.split('').map((d, i) => (
          <View key={i} className="size-16 items-center justify-center rounded-card bg-muted">
            <Text variant="title">{shown ? d : '•'}</Text>
          </View>
        ))}
      </View>
      <Button
        size="lg"
        variant={shown ? 'secondary' : 'default'}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setShown(!shown);
        }}>
        <Icon as={EyeIcon} className={shown ? 'text-secondary-foreground' : 'text-primary-foreground'} />
        <Text>{shown ? 'Hide PIN' : 'Show PIN'}</Text>
      </Button>
    </Sheet>
  );
}
