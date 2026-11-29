import { router, useLocalSearchParams } from 'expo-router';
import { ArrowDownLeftIcon, ArrowUpRightIcon, Trash2Icon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { PersonAvatar } from '@/components/bank/bank-icon';
import { ActionButton, CopyRow, Panel } from '@/components/bank/bits';
import { TransactionRow } from '@/components/bank/transaction-row';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Text } from '@/components/ui/text';
import { deleteRecipient, useBank } from '@/lib/bank/store';

export default function RecipientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bank = useBank();
  const r = bank.recipients.find((x) => x.id === id);
  const [askDelete, setAskDelete] = React.useState(false);
  if (!r) return null;
  const history = bank.transactions.filter((t) => t.recipientId === r.id).slice(0, 5);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section px-screen pb-section pt-item">
      <View className="items-center gap-item">
        <PersonAvatar name={r.name} size="xxl" />
        <View className="items-center gap-line">
          <Text variant="title" className="text-center">
            {r.name}
          </Text>
          <Text variant="callout" className="text-muted-foreground">
            {r.bank} · ending {r.accountNumber.slice(-4)}
          </Text>
        </View>
      </View>

      <View className="flex-row justify-center gap-section">
        <ActionButton icon={ArrowUpRightIcon} label="Send" onPress={() => router.push({ pathname: '/send', params: { recipient: r.id, mode: 'send' } })} />
        <ActionButton icon={ArrowDownLeftIcon} label="Request" onPress={() => router.push({ pathname: '/send', params: { recipient: r.id, mode: 'request' } })} />
        <ActionButton icon={Trash2Icon} label="Delete" onPress={() => setAskDelete(true)} active />
      </View>

      {history.length ? (
        <View className="gap-group">
          <Text variant="subheading">Between you</Text>
          {history.map((t) => (
            <TransactionRow key={t.id} tx={t} />
          ))}
        </View>
      ) : null}

      <View className="gap-group">
        <Text variant="subheading">Account details</Text>
        <Panel>
          <CopyRow first label="Account holder" value={r.name} />
          <CopyRow label="Account number" value={r.accountNumber} />
          <CopyRow label="Routing number" value={r.routing} />
          <CopyRow label="Bank" value={r.bank} copy={null} />
          <CopyRow label="Account type" value={r.accountType} copy={null} />
          <CopyRow label="Email" value={r.email} />
          <CopyRow label="Phone" value={r.phone} />
          <CopyRow label="Address" value={r.address} />
        </Panel>
      </View>

      <AlertDialog open={askDelete} onOpenChange={setAskDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {r.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They leave your recipients. Past transfers stay in your history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive"
              onPress={() => {
                router.back();
                deleteRecipient(r.id);
              }}>
              <Text className="text-destructive-foreground">Delete</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScrollView>
  );
}
