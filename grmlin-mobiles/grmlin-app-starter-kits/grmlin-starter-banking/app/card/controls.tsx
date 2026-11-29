import { useLocalSearchParams } from 'expo-router';
import { BanknoteIcon, CreditCardIcon, GlobeIcon, NfcIcon, SmartphoneIcon, CpuIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Switch } from '@/components/ui/switch';
import { setControl, useBank } from '@/lib/bank/store';
import type { CardControls } from '@/lib/bank/types';

const CONTROLS: { key: keyof CardControls; title: string; detail: string; icon: typeof GlobeIcon }[] = [
  { key: 'online', title: 'Online payments', detail: 'Pay on websites and in apps', icon: GlobeIcon },
  { key: 'contactless', title: 'Contactless', detail: 'Tap the card to pay', icon: NfcIcon },
  { key: 'chip', title: 'Chip and PIN', detail: 'Insert the card into a machine', icon: CpuIcon },
  { key: 'stripe', title: 'Magnetic stripe', detail: 'Swipe the card (older machines)', icon: CreditCardIcon },
  { key: 'wallet', title: 'Mobile wallet', detail: 'Apple Pay and Google Pay', icon: SmartphoneIcon },
  { key: 'atm', title: 'Cash withdrawals', detail: 'Take cash out at ATMs', icon: BanknoteIcon },
];

export default function CardControlsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const card = useBank().cards.find((c) => c.id === id);
  if (!card) return null;

  return (
    <Screen>
      <ListGroup
        title={`${card.type} · •••• ${card.number.slice(-4)}`}
        footer="Turn off what you don't use: a blocked way to pay can't be used by anyone who copies your card.">
        {CONTROLS.map((c) => (
          <ListRow
            key={c.key}
            icon={c.icon}
            title={c.title}
            detail={c.detail}
            onPress={() => setControl(card.id, c.key, !card.controls[c.key])}
            right={
              <Switch
                checked={card.controls[c.key]}
                onCheckedChange={(on) => setControl(card.id, c.key, on)}
                accessibilityLabel={c.title}
              />
            }
          />
        ))}
      </ListGroup>
    </Screen>
  );
}
