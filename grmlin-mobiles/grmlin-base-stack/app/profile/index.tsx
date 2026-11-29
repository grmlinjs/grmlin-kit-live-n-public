import { SettingsIcon, ShieldCheckIcon, UserRoundPenIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { initials, useProfile } from '@/lib/sample/profile';

// The person's hub (theme-base.md 7.1): who they are, then everything personal.
export default function ProfileScreen() {
  const profile = useProfile();

  return (
    <Screen>
      <View className="items-center gap-item rounded-card border border-hairline border-border bg-card px-item py-section">
        <Avatar alt={profile.name} className="size-20">
          {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
          <AvatarFallback>
            <Text variant="heading" className="text-muted-foreground">
              {initials(profile.name)}
            </Text>
          </AvatarFallback>
        </Avatar>
        <View className="min-w-0 items-center gap-line">
          <Text variant="heading" numberOfLines={1}>
            {profile.name}
          </Text>
          <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
            {profile.email}
          </Text>
        </View>
      </View>

      <ListGroup>
        <ListRow icon={UserRoundPenIcon} title="Edit profile" href="/profile/edit" />
        <ListRow icon={ShieldCheckIcon} title="Account" detail="Password, two-factor, your data" href="/profile/account" />
        <ListRow icon={SettingsIcon} title="Settings" detail="Appearance, about" href="/profile/settings" />
      </ListGroup>
    </Screen>
  );
}
