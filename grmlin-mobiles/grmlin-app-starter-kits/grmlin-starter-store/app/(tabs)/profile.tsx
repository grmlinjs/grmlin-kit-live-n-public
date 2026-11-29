import { CreditCardIcon, HeartIcon, MapPinIcon, PackageIcon, RotateCcwIcon, SettingsIcon, ShieldCheckIcon, UserRoundPenIcon } from 'lucide-react-native';
import { Alert, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { useTabBarSpace } from '@/components/shoes/cards';
import { ListGroup, ListRow } from '@/components/list';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { bagCount } from '@/lib/shoes/logic';
import { CARDS } from '@/lib/shoes/sample';
import { resetShoes, useShoes } from '@/lib/shoes/store';
import { initials, useProfile } from '@/lib/sample/profile';

export default function Profile() {
  const profile = useProfile();
  const space = useTabBarSpace();
  const { orders, wishlist, bag, addresses } = useShoes();
  const stats = [
    { value: orders.length, label: 'Orders' },
    { value: wishlist.length, label: 'Saved' },
    { value: bagCount(bag), label: 'In bag' },
  ];

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Profile" />
      <ScrollView contentContainerClassName="gap-section px-screen pt-item" contentContainerStyle={{ paddingBottom: space }}>
        <View className="items-center gap-item">
          <Avatar alt={profile.name} className="size-20">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="heading" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="items-center gap-line">
            <Text variant="title">{profile.name}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {profile.email}
            </Text>
          </View>
        </View>

        <View className="flex-row gap-item">
          {stats.map((s) => (
            <View key={s.label} className="flex-1 items-center gap-line rounded-card border border-hairline border-border bg-card py-item">
              <Text variant="heading">{s.value}</Text>
              <Text variant="caption" className="text-muted-foreground">
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        <ListGroup title="Shopping">
          <ListRow icon={PackageIcon} title="My orders" href="/orders" />
          <ListRow icon={HeartIcon} title="Wishlist" value={String(wishlist.length)} href="/wishlist" />
          <ListRow icon={MapPinIcon} title="Addresses" value={String(addresses.length)} href="/addresses" />
          <ListRow icon={CreditCardIcon} title="Payment methods" value={String(CARDS.length)} href="/payments" />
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
              Alert.alert('Start again?', 'This clears your bag, wishlist and orders and puts the sample back.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Start again', style: 'destructive', onPress: resetShoes },
              ])
            }
          />
        </ListGroup>
      </ScrollView>
    </View>
  );
}
