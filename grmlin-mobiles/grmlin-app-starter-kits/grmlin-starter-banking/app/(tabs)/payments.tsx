import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { AtSignIcon, CalendarClockIcon, HandCoinsIcon, Link2Icon, RepeatIcon, RotateCwIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/bank/bits';
import { SpendingBars } from '@/components/bank/spending-bars';
import { ListGroup, ListRow } from '@/components/list';
import { Text } from '@/components/ui/text';
import { spendingByMonth } from '@/lib/bank/sample';
import { useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';

export default function Payments() {
  const bank = useBank();
  const [copied, setCopied] = React.useState(false);
  const data = React.useMemo(() => spendingByMonth(), []);
  const thisMonth = data.at(-1)!.cents;
  const active = (xs: { active: boolean }[]) => xs.filter((x) => x.active).length;
  const upcoming = bank.scheduled.filter((s) => s.status === 'upcoming').length;
  const pending = bank.requests.filter((r) => r.status === 'pending').length;

  async function copyHandle() {
    await Clipboard.setStringAsync(bank.account.handle);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Payments" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="gap-item rounded-card border border-hairline border-border bg-card p-item">
          <View className="gap-line">
            <Text variant="callout" className="text-muted-foreground">
              Spent this month
            </Text>
            <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
              {formatCents(thisMonth, { whole: true })}
            </Text>
          </View>
          <SpendingBars data={data} />
        </View>

        <ListGroup title="Regular payments">
          <ListRow icon={RotateCwIcon} title="Direct debits" detail={`${active(bank.directDebits)} active`} href="/payments/direct-debits" />
          <ListRow icon={RepeatIcon} title="Recurring card payments" detail={`${active(bank.recurring)} active`} href="/payments/recurring" />
          <ListRow icon={CalendarClockIcon} title="Scheduled transfers" detail={upcoming ? `${upcoming} upcoming` : 'Send money on a later date'} href="/payments/scheduled" />
          <ListRow icon={HandCoinsIcon} title="Payment requests" detail={pending ? `${pending} waiting` : 'Ask people to pay you'} href="/payments/requests" />
        </ListGroup>

        <ListGroup title="Payment tools">
          <ListRow
            icon={AtSignIcon}
            title="Your handle"
            detail="People can pay you with it"
            value={copied ? 'Copied' : bank.account.handle}
            onPress={copyHandle}
          />
          <ListRow icon={Link2Icon} title="Get paid by link" detail="A link or QR code anyone can pay" href="/payments/link" />
        </ListGroup>
      </ScrollView>
    </View>
  );
}
