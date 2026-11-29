import { router } from 'expo-router';
import { ArrowDownLeftIcon, ArrowUpRightIcon, BellIcon, EyeIcon, EyeOffIcon, FileTextIcon, PlusIcon } from 'lucide-react-native';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { BalanceChart } from '@/components/bank/balance-chart';
import { ActionButton, HeaderIcon, SectionHeader, TabHeader } from '@/components/bank/bits';
import { CardVisual } from '@/components/bank/card-visual';
import { TransactionRow } from '@/components/bank/transaction-row';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { toggleBalanceHidden, useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';
import { initials, useProfile } from '@/lib/sample/profile';

export default function Home() {
  const bank = useBank();
  const profile = useProfile();
  const { width } = useWindowDimensions();
  const hidden = bank.balanceHidden;
  const unread = bank.notifications.some((n) => !n.read);
  const first = profile.name.split(' ')[0];

  return (
    <View className="flex-1 bg-background">
      <TabHeader
        left={
          <Pressable
            onPress={() => router.navigate('/me')}
            accessibilityRole="button"
            accessibilityLabel="Profile"
            className="flex-row items-center gap-group">
            <Avatar alt={profile.name} className="size-9">
              {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
              <AvatarFallback>
                <Text variant="micro" className="text-muted-foreground">
                  {initials(profile.name)}
                </Text>
              </AvatarFallback>
            </Avatar>
            <Text className="font-medium">Hi {first}</Text>
          </Pressable>
        }
        right={
          <>
            <HeaderIcon
              icon={hidden ? EyeOffIcon : EyeIcon}
              label={hidden ? 'Show balance' : 'Hide balance'}
              onPress={toggleBalanceHidden}
            />
            <HeaderIcon icon={BellIcon} label="Notifications" href="/notifications" dot={unread} />
          </>
        }
      />
      <ScrollView contentContainerClassName="gap-section pb-section">
        <View className="gap-item px-screen">
          <View className="gap-line">
            <Text variant="callout" className="text-muted-foreground">
              Total balance
            </Text>
            <View className="flex-row flex-wrap items-center gap-group">
              <Text variant="display" style={{ fontVariant: ['tabular-nums'] }}>
                {hidden ? '••••••' : formatCents(bank.account.balanceCents)}
              </Text>
              {!hidden ? (
                <View className="rounded-full bg-primary/15 px-2.5 py-1">
                  <Text variant="caption" className="text-brand-text">
                    +{bank.account.changePct}% this month
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
          <BalanceChart balanceCents={bank.account.balanceCents} hidden={hidden} />
        </View>

        <View className="flex-row justify-between px-screen">
          <ActionButton icon={ArrowUpRightIcon} label="Send" href="/recipient/pick?mode=send" />
          <ActionButton icon={ArrowDownLeftIcon} label="Request" href="/recipient/pick?mode=request" />
          <ActionButton icon={PlusIcon} label="Add card" href="/card/add" />
          <ActionButton icon={FileTextIcon} label="Statements" href="/statements" />
        </View>

        <View className="gap-item">
          <View className="px-screen">
            <SectionHeader title="Cards" href="/cards" action="Manage" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="grow-0" contentContainerClassName="gap-item px-screen">
            {bank.cards.map((c) => (
              <Pressable key={c.id} onPress={() => router.navigate({ pathname: '/cards', params: { card: c.id } })} accessibilityRole="button" accessibilityLabel={`${c.brand} card ending ${c.number.slice(-4)}`}>
                <CardVisual card={c} width={Math.min(width * 0.62, 260)} />
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View className="gap-group px-screen">
          <SectionHeader title="Transactions" href="/transactions" />
          {bank.transactions.slice(0, 5).map((t) => (
            <TransactionRow key={t.id} tx={t} hidden={hidden} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
