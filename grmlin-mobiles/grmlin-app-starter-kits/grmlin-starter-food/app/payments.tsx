import { BanknoteIcon, CheckIcon, CreditCardIcon, PlusIcon, SmartphoneIcon } from 'lucide-react-native';
import { Alert } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { PAYMENTS } from '@/lib/eats/sample';
import { setPayment, useEats } from '@/lib/eats/store';
import type { Payment } from '@/lib/eats/types';

const ICON: Record<Payment['kind'], typeof CreditCardIcon> = { apple: SmartphoneIcon, card: CreditCardIcon, cash: BanknoteIcon };

// UI only. A real app adds cards through its payment provider's own sheet
// (Stripe, Adyen…) and never sees the card number.
export default function Payments() {
  const { paymentId } = useEats();
  return (
    <Screen>
      <ListGroup title="Pay with" footer="The one with the tick is used at checkout.">
        {PAYMENTS.map((p) => (
          <ListRow
            key={p.id}
            icon={ICON[p.kind]}
            title={p.label}
            detail={p.detail}
            onPress={() => setPayment(p.id)}
            right={p.id === paymentId ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
          />
        ))}
      </ListGroup>
      <ListGroup>
        <ListRow icon={PlusIcon} title="Add a card" onPress={() => Alert.alert('Add a card', "In a real app your payment provider's card form opens here.")} />
      </ListGroup>
    </Screen>
  );
}
