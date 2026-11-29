import { CreditCardIcon, HeartIcon, MapPinIcon, ReceiptTextIcon, RotateCcwIcon, SettingsIcon, ShieldCheckIcon, TicketPercentIcon, UserRoundPenIcon } from 'lucide-react-native';
import { Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { TabHeader } from '@/components/app/bits';
import { ListGroup, ListRow } from '@/components/list';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { resetEats, useEats } from '@/lib/eats/store';
import { initials, useProfile } from '@/lib/sample/profile';

export default function Account() {
  const profile = useProfile();
  const { addresses, addressId, favourites, orders } = useEats();
  const address = addresses.find((a) => a.id === addressId);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Account" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="flex-row items-center gap-item">
          <Avatar alt={profile.name} className="size-16">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="subheading" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="heading" numberOfLines={1}>
              {profile.name}
            </Text>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {orders.length} orders · {profile.email}
            </Text>
          </View>
        </View>

        <ListGroup title="Ordering">
          <ListRow icon={MapPinIcon} title="Addresses" detail={address ? `${address.label} · ${address.line}` : undefined} href="/addresses" />
          <ListRow icon={HeartIcon} title="Favourites" value={String(favourites.length)} href="/favourites" />
          <ListRow icon={CreditCardIcon} title="Payment methods" href="/payments" />
          <ListRow icon={TicketPercentIcon} title="Vouchers" onPress={() => router.navigate('/deals')} />
          <ListRow icon={ReceiptTextIcon} title="Orders" onPress={() => router.navigate('/orders')} />
        </ListGroup>

        <ListGroup title="Account">
          <ListRow icon={UserRoundPenIcon} title="Edit profile" detail="Name, photo, email" href="/profile/edit" />
          <ListRow icon={ShieldCheckIcon} title="Account" detail="Password, two-factor, your data" href="/profile/account" />
          <ListRow icon={SettingsIcon} title="Settings" detail="Appearance, about" href="/profile/settings" />
        </ListGroup>

        <ListGroup footer="Sample data: everything stays on this phone and no payments are taken.">
          <ListRow
            icon={RotateCcwIcon}
            title="Start again with the sample"
            destructive
            onPress={() =>
              Alert.alert('Start again?', 'This clears your basket, orders and favourites and puts the sample back.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Start again', style: 'destructive', onPress: resetEats },
              ])
            }
          />
        </ListGroup>
      </ScrollView>
    </View>
  );
}
