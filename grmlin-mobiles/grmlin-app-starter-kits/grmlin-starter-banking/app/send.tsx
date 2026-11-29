import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon, CheckIcon, DeleteIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PersonAvatar } from '@/components/bank/bank-icon';
import { DetailRow, Panel } from '@/components/bank/bits';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { amountToCents, displayAmount, pressKey } from '@/lib/bank/keypad';
import { requestMoney, sendMoney, useBank } from '@/lib/bank/store';
import { formatCents } from '@/lib/money';
import { cn } from '@/lib/utils';

const REASONS = [
  'Paying a friend back',
  'Rent or bills',
  'Goods and services',
  'Gift',
  'Savings or investment',
  'Something else',
];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];

export default function SendFlow() {
  const { recipient: recipientId, mode = 'send' } = useLocalSearchParams<{ recipient: string; mode?: 'send' | 'request' }>();
  const bank = useBank();
  const insets = useSafeAreaInsets();
  const r = bank.recipients.find((x) => x.id === recipientId);
  const sending = mode === 'send';

  const [step, setStep] = React.useState(0);
  const [amount, setAmount] = React.useState('');
  const [reason, setReason] = React.useState<string | null>(null);
  const [doneAt, setDoneAt] = React.useState<Date | null>(null);

  const cents = amountToCents(amount);
  const available = bank.account.balanceCents;
  const dailyLeft = Math.max(bank.limits.daily.limitCents - bank.limits.daily.usedCents, 0);
  const amountProblem = !cents
    ? null
    : sending && cents > available
      ? "That's more than your balance."
      : sending && cents > dailyLeft
        ? `That's over today's limit: ${formatCents(dailyLeft)} left.`
        : null;

  if (!r) return null;
  const steps = 4;

  function next() {
    if (step === 0 && (!cents || amountProblem)) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (step === 1 && !reason) return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (step === 2) {
      if (sending) sendMoney({ recipientId: r!.id, amountCents: cents, reason: reason! });
      else requestMoney({ recipientId: r!.id, amountCents: cents, reason: reason! });
      setDoneAt(new Date());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else Haptics.selectionAsync();
    setStep((s) => s + 1);
  }

  const time = (d: Date, plusMin = 0) =>
    new Date(d.getTime() + plusMin * 60_000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 12) }}>
      {/* Header: back (after step 1, not on the last), progress, close. */}
      <View className="gap-item px-screen pt-group">
        <View className="h-11 flex-row items-center justify-between">
          {step > 0 && step < 3 ? (
            <Pressable onPress={() => setStep(step - 1)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back" className="size-11 items-center justify-center rounded-full active:bg-muted">
              <Icon as={ArrowLeftIcon} size={22} className="text-foreground" />
            </Pressable>
          ) : (
            <View className="size-11" />
          )}
          <Text variant="subheading">{sending ? 'Send money' : 'Request money'}</Text>
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close" className="size-11 items-center justify-center rounded-full active:bg-muted">
            <Icon as={XIcon} size={22} className="text-foreground" />
          </Pressable>
        </View>
        <View className="flex-row gap-1.5">
          {Array.from({ length: steps }, (_, i) => (
            <View key={i} className={cn('h-1 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-muted')} />
          ))}
        </View>
      </View>

      <Animated.View key={step} entering={FadeInDown.duration(220)} className="flex-1">
        {step === 0 ? (
          <View className="flex-1 justify-between px-screen pt-section">
            <View className="items-center gap-item">
              <View className="flex-row items-center gap-group rounded-full bg-muted py-1.5 pl-1.5 pr-item">
                <PersonAvatar name={r.name} size="sm" />
                <Text className="font-medium">
                  {sending ? 'To' : 'From'} {r.name}
                </Text>
              </View>
              <Text
                className={cn('font-display text-[56px] leading-[64px]', !amount && 'text-muted-foreground', amountProblem && 'text-destructive')}
                style={{ fontVariant: ['tabular-nums'] }}
                adjustsFontSizeToFit
                numberOfLines={1}
                accessibilityLabel={`Amount ${formatCents(cents)}`}>
                ${displayAmount(amount)}
              </Text>
              <Text variant="callout" className={amountProblem ? 'text-destructive' : 'text-muted-foreground'}>
                {amountProblem ?? (sending ? `${formatCents(available)} available` : 'They get a request to pay you')}
              </Text>
            </View>
            <View className="flex-row flex-wrap">
              {KEYS.map((k) => (
                <Pressable
                  key={k}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setAmount((a) => pressKey(a, k));
                  }}
                  onLongPress={k === 'back' ? () => setAmount('') : undefined}
                  accessibilityRole="button"
                  accessibilityLabel={k === 'back' ? 'Delete' : k === '.' ? 'Decimal point' : k}
                  className="h-16 w-1/3 items-center justify-center rounded-full active:bg-muted">
                  {k === 'back' ? <Icon as={DeleteIcon} size={26} className="text-foreground" /> : <Text className="text-[28px] font-medium">{k}</Text>}
                </Pressable>
              ))}
            </View>
          </View>
        ) : step === 1 ? (
          <ScrollView contentContainerClassName="gap-section px-screen pt-section">
            <View className="gap-group">
              <Text variant="title">{sending ? "What's it for?" : 'What for?'}</Text>
              <Text className="text-muted-foreground">
                {sending ? 'It keeps your account safe, and shows in your history.' : `${r.name.split(' ')[0]} sees this with the request.`}
              </Text>
            </View>
            <View className="gap-group">
              {REASONS.map((x) => (
                <Pressable
                  key={x}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setReason(x);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: reason === x }}
                  className={cn(
                    'min-h-14 flex-row items-center justify-between rounded-card border px-item',
                    reason === x ? 'border-primary bg-primary/10' : 'border-border bg-card active:bg-muted'
                  )}>
                  <Text className="font-medium">{x}</Text>
                  {reason === x ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
                </Pressable>
              ))}
            </View>
          </ScrollView>
        ) : step === 2 ? (
          <ScrollView contentContainerClassName="gap-section px-screen pt-section">
            <View className="items-center gap-item">
              <PersonAvatar name={r.name} size="xl" />
              <View className="items-center gap-line">
                <Text variant="display" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatCents(cents)}
                </Text>
                <Text className="text-muted-foreground">
                  {sending ? 'to' : 'from'} {r.name}
                </Text>
              </View>
            </View>
            <Panel>
              <DetailRow first label={sending ? 'You send' : 'You ask for'} value={formatCents(cents)} />
              <DetailRow label="Fee" value="Free" />
              <DetailRow label="Reason" value={reason ?? ''} />
              <DetailRow label="Bank" value={`${r.bank} · ending ${r.accountNumber.slice(-4)}`} />
              <DetailRow label="Arrives" value={sending ? 'In seconds' : 'When they pay'} />
              {sending ? <DetailRow label="Balance after" value={formatCents(available - cents)} /> : null}
            </Panel>
          </ScrollView>
        ) : (
          <ScrollView contentContainerClassName="gap-section px-screen pt-section">
            <View className="items-center gap-item">
              <View className="size-20 items-center justify-center rounded-full bg-primary">
                <Icon as={CheckIcon} size={36} className="text-primary-foreground" />
              </View>
              <Text variant="title" className="text-center">
                {sending ? 'Sent' : 'Request sent'}
              </Text>
              <Text className="text-center text-muted-foreground">
                {sending
                  ? `${formatCents(cents)} is on its way to ${r.name}.`
                  : `We've asked ${r.name} for ${formatCents(cents)}. You'll get a notification when they pay.`}
              </Text>
            </View>
            {sending && doneAt ? (
              <View className="gap-item">
                <Text variant="subheading">Your transfer</Text>
                {[
                  ['You set up the transfer', time(doneAt)],
                  [`${formatCents(cents)} left your account`, time(doneAt)],
                  [`We paid ${r.bank}`, time(doneAt)],
                  [`${r.name.split(' ')[0]} has the money`, time(doneAt)],
                ].map(([what, when], i, all) => (
                  <View key={what} className="flex-row gap-item">
                    <View className="items-center">
                      <View className="size-6 items-center justify-center rounded-full bg-primary">
                        <Icon as={CheckIcon} size={14} className="text-primary-foreground" />
                      </View>
                      {i < all.length - 1 ? <View className="w-0.5 flex-1 bg-primary/40" /> : null}
                    </View>
                    <View className="flex-1 gap-line pb-item">
                      <Text className="font-medium">{what}</Text>
                      <Text variant="caption" className="text-muted-foreground">
                        Today at {when}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        )}
      </Animated.View>

      <View className="px-screen pt-group">
        {step < 3 ? (
          <Button size="lg" onPress={next} disabled={(step === 0 && (!cents || !!amountProblem)) || (step === 1 && !reason)}>
            <Text>{step === 2 ? (sending ? `Send ${formatCents(cents)}` : `Request ${formatCents(cents)}`) : 'Continue'}</Text>
          </Button>
        ) : (
          <Button size="lg" onPress={() => router.back()}>
            <Text>Done</Text>
          </Button>
        )}
      </View>
    </View>
  );
}
