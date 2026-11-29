import { useLocalSearchParams } from 'expo-router';

import { CopyRow, Panel } from '@/components/bank/bits';
import { Sheet } from '@/components/bank/sheet';
import { formatCardNumber } from '@/lib/bank/card-number';
import { useBank } from '@/lib/bank/store';

export default function CardDetailsSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const card = useBank().cards.find((c) => c.id === id);
  if (!card) return null;
  return (
    <Sheet title="Card details" description="Tap Copy to paste them into a checkout.">
      <Panel>
        <CopyRow first label="Name on card" value={card.holder} />
        <CopyRow label="Card number" value={formatCardNumber(card.number)} copy={card.number} />
        <CopyRow label="Expiry" value={card.expiry} />
        <CopyRow label="Security code" value={card.cvv} />
        {card.billing ? <CopyRow label="Billing address" value={card.billing} /> : null}
      </Panel>
    </Sheet>
  );
}
