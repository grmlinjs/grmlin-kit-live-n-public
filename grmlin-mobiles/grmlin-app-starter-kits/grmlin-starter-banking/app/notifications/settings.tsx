import { AlertTriangleIcon, ArrowDownLeftIcon, BellIcon, FileTextIcon, GiftIcon, ShieldIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Switch } from '@/components/ui/switch';
import { setNotificationPref, useBank, type NotificationPrefs } from '@/lib/bank/store';

const PREFS: { key: keyof NotificationPrefs; title: string; detail: string; icon: typeof BellIcon }[] = [
  { key: 'transactions', title: 'Card payments', detail: 'Every time a card is used', icon: BellIcon },
  { key: 'received', title: 'Money in', detail: 'When someone pays you', icon: ArrowDownLeftIcon },
  { key: 'lowBalance', title: 'Low balance', detail: 'When you go under $100', icon: AlertTriangleIcon },
  { key: 'security', title: 'Security', detail: 'New sign-ins and changes', icon: ShieldIcon },
  { key: 'statements', title: 'Statements', detail: 'When a statement is ready', icon: FileTextIcon },
  { key: 'offers', title: 'Offers', detail: 'Cashback and new features', icon: GiftIcon },
];

export default function NotificationSettings() {
  const { notificationPrefs } = useBank();
  return (
    <Screen>
      <ListGroup title="Tell me about" footer="Security messages about your account are always sent, even when this is off.">
        {PREFS.map((p) => (
          <ListRow
            key={p.key}
            icon={p.icon}
            title={p.title}
            detail={p.detail}
            onPress={() => setNotificationPref(p.key, !notificationPrefs[p.key])}
            right={<Switch checked={notificationPrefs[p.key]} onCheckedChange={(on) => setNotificationPref(p.key, on)} accessibilityLabel={p.title} />}
          />
        ))}
      </ListGroup>
    </Screen>
  );
}
