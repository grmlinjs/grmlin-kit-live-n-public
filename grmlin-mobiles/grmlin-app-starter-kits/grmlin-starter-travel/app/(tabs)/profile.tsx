import { router } from 'expo-router';
import { HeartIcon, LuggageIcon, RotateCcwIcon, SettingsIcon, ShieldCheckIcon, UserRoundPenIcon, UsersIcon } from 'lucide-react-native';
import { Alert, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { ListGroup, ListRow } from '@/components/list';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { dayKey, guestLabel, tripWhen } from '@/lib/stays/logic';
import { resetStays, useStays } from '@/lib/stays/store';
import { initials, useProfile } from '@/lib/sample/profile';

export default function Profile() {
  const profile = useProfile();
  const { bookings, saved, guests } = useStays();
  const today = dayKey();
  const trips = bookings.filter((b) => tripWhen(b, today).state === 'past').length;

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Profile" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item">
          <Avatar alt={profile.name} className="size-20">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="heading" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="heading" numberOfLines={1}>
              {profile.name}
            </Text>
            <Text variant="callout" className="text-muted-foreground">
              {trips} {trips === 1 ? 'trip' : 'trips'} · {saved.length} saved
            </Text>
          </View>
        </View>

        <ListGroup title="Travel">
          <ListRow icon={LuggageIcon} title="Trips" onPress={() => router.navigate('/trips')} />
          <ListRow icon={HeartIcon} title="Wishlists" value={String(saved.length)} onPress={() => router.navigate('/wishlists')} />
          <ListRow icon={UsersIcon} title="Usual guests" value={guestLabel(guests)} href="/guests" />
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
              Alert.alert('Start again?', 'This clears your trips, wishlists and messages and puts the sample back.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Start again', style: 'destructive', onPress: resetStays },
              ])
            }
          />
        </ListGroup>
      </ScrollView>
    </View>
  );
}
