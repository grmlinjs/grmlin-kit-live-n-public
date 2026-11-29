import * as Haptics from 'expo-haptics';
import { Link, router } from 'expo-router';
import { BriefcaseIcon, CheckIcon, HomeIcon, MapPinIcon, PlusIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { setAddress, useEats } from '@/lib/eats/store';
import { cn } from '@/lib/utils';

const ICON = { Home: HomeIcon, Work: BriefcaseIcon } as Record<string, typeof HomeIcon>;

export default function Addresses() {
  const { addresses, addressId } = useEats();
  return (
    <Sheet title="Deliver to">
      <Panel>
        {addresses.map((a, i) => (
          <Pressable
            key={a.id}
            onPress={() => {
              Haptics.selectionAsync();
              setAddress(a.id);
              router.back();
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: a.id === addressId }}
            className={cn('min-h-[64px] flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
            <View className="size-10 items-center justify-center rounded-full bg-muted">
              <Icon as={ICON[a.label] ?? MapPinIcon} size={18} className="text-foreground" />
            </View>
            <View className="min-w-0 flex-1 gap-line">
              <Text className="font-medium">{a.label}</Text>
              <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
                {a.line}, {a.city}
              </Text>
            </View>
            {a.id === addressId ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
          </Pressable>
        ))}
      </Panel>
      <Link href="/address-new" asChild>
        <Button variant="secondary">
          <Icon as={PlusIcon} size={18} className="text-secondary-foreground" />
          <Text>Add an address</Text>
        </Button>
      </Link>
    </Sheet>
  );
}
