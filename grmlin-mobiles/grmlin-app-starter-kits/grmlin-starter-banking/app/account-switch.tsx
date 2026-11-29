import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { PersonAvatar } from '@/components/bank/bank-icon';
import { Sheet } from '@/components/bank/sheet';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { setAccount, useBank } from '@/lib/bank/store';
import { useProfile } from '@/lib/sample/profile';
import { cn } from '@/lib/utils';

export default function AccountSwitch() {
  const { accountId } = useBank();
  const profile = useProfile();
  const accounts = [
    { id: 'personal' as const, name: profile.name, type: 'Personal account' },
    { id: 'business' as const, name: 'Lovelace Studio', type: 'Business account' },
  ];
  return (
    <Sheet title="Switch account">
      <View className="gap-group">
        {accounts.map((a) => {
          const on = a.id === accountId;
          return (
            <Pressable
              key={a.id}
              onPress={() => {
                Haptics.selectionAsync();
                setAccount(a.id);
                router.back();
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              className={cn('flex-row items-center gap-item rounded-card border p-item', on ? 'border-primary bg-primary/10' : 'border-border bg-card active:bg-muted')}>
              <PersonAvatar name={a.name} />
              <View className="min-w-0 flex-1 gap-line">
                <Text className="font-medium">{a.name}</Text>
                <Text variant="callout" className="text-muted-foreground">
                  {a.type}
                </Text>
              </View>
              {on ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}
