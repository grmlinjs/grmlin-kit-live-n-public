import { CheckIcon, CreditCardIcon, PlusIcon, SmartphoneIcon } from 'lucide-react-native';
import { Alert } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { CARDS } from '@/lib/shoes/sample';
import { setCard, useShoes } from '@/lib/shoes/store';

// UI only. A real shop adds cards through its payment provider's own sheet
// (Stripe, Adyen…) and never sees the card number.
export default function Payments() {
  const { cardId } = useShoes();
  const tick = (on: boolean) => (on ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null);
  return (
    <Screen>
      <ListGroup title="Pay with" footer="The one with the tick is used at checkout.">
        <ListRow icon={SmartphoneIcon} title="Apple Pay" onPress={() => setCard('apple')} right={tick(cardId === 'apple')} />
        {CARDS.map((c) => (
          <ListRow key={c.id} icon={CreditCardIcon} title={`${c.label} ending ${c.last4}`} detail={`Expires ${c.expiry}`} onPress={() => setCard(c.id)} right={tick(c.id === cardId)} />
        ))}
      </ListGroup>
      <ListGroup>
        <ListRow icon={PlusIcon} title="Add a card" onPress={() => Alert.alert('Add a card', "In a real app your payment provider's card form opens here.")} />
      </ListGroup>
    </Screen>
  );
}
