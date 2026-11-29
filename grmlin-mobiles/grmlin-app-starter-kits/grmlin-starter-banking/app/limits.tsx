import { router } from 'expo-router';
import { View } from 'react-native';

import { Panel } from '@/components/bank/bits';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';

function hoursToMidnight(now = new Date()) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.ceil((midnight.getTime() - now.getTime()) / 3_600_000);
}
function daysToMonthEnd(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1;
}

function Limit({
  which,
  title,
  resets,
}: {
  which: 'daily' | 'monthly';
  title: string;
  resets: string;
}) {
  const { limitCents, usedCents } = useBank().limits[which];
  const left = Math.max(limitCents - usedCents, 0);
  const pct = Math.min(100, Math.round((usedCents / limitCents) * 100));
  return (
    <Panel className="gap-item py-item">
      <View className="flex-row items-start justify-between gap-item">
        <View className="min-w-0 flex-1 gap-line">
          <Text variant="subheading">{title}</Text>
          <Text variant="callout" className="text-muted-foreground">
            {resets}
          </Text>
        </View>
        <Text variant="subheading" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCents(limitCents, { whole: true })}
        </Text>
      </View>
      <Progress value={pct} indicatorClassName={pct >= 90 ? 'bg-destructive' : undefined} />
      <View className="flex-row justify-between">
        <Text variant="callout" className="text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCents(usedCents, { whole: true })} spent
        </Text>
        <Text variant="callout" className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCents(left, { whole: true })} left
        </Text>
      </View>
      <Button variant="secondary" size="sm" className="self-start" onPress={() => router.push({ pathname: '/limit-change', params: { which } })}>
        <Text>Change</Text>
      </Button>
    </Panel>
  );
}

export default function Limits() {
  const h = hoursToMidnight();
  const d = daysToMonthEnd();
  return (
    <Screen>
      <Text className="text-muted-foreground">The most your cards can spend or withdraw. Lower limits protect you if a card is lost.</Text>
      <Limit which="daily" title="Daily limit" resets={`Resets in ${h} hour${h === 1 ? '' : 's'}`} />
      <Limit which="monthly" title="Monthly limit" resets={`Resets in ${d} day${d === 1 ? '' : 's'}`} />
    </Screen>
  );
}
