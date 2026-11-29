import { CheckIcon, MapPinIcon, PlusIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { setAddress, useShoes } from '@/lib/shoes/store';

export default function Addresses() {
  const { addresses, addressId } = useShoes();
  return (
    <Screen>
      <ListGroup title="Deliver to" footer="The one with the tick is used at checkout.">
        {addresses.map((a) => (
          <ListRow
            key={a.id}
            icon={MapPinIcon}
            title={a.name}
            detail={`${a.line}, ${a.city} ${a.postcode}`}
            onPress={() => setAddress(a.id)}
            right={a.id === addressId ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
          />
        ))}
      </ListGroup>
      <ListGroup>
        <ListRow icon={PlusIcon} title="Add an address" href="/address-new" />
      </ListGroup>
    </Screen>
  );
}
