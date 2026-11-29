import { router } from 'expo-router';
import {
  BellIcon, ChevronRightIcon, FileTextIcon, GaugeIcon, GlobeIcon, HelpCircleIcon, InboxIcon, LogOutIcon,
  PaletteIcon, ShieldCheckIcon, UserRoundPenIcon,
} from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/bank/bits';
import { ListGroup, ListRow } from '@/components/list';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { LANGUAGES } from '@/lib/bank/sample';
import { signOut, useBank } from '@/lib/bank/store';
import { initials, useProfile } from '@/lib/sample/profile';

export default function Me() {
  const profile = useProfile();
  const bank = useBank();
  const [askSignOut, setAskSignOut] = React.useState(false);
  const unread = bank.notifications.filter((n) => !n.read).length;
  const language = LANGUAGES.find(([code]) => code === bank.language)?.[1] ?? 'English';
  const business = bank.accountId === 'business';

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Profile" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="items-center gap-item">
          <Avatar alt={profile.name} className="size-24">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="title" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="items-center gap-line">
            <Text variant="title">{business ? 'Lovelace Studio' : profile.name}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {business ? 'Business account' : 'Personal account'} · {bank.account.handle}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/account-switch')}
          accessibilityRole="button"
          className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted">
          <View className="flex-row">
            <View className="size-9 items-center justify-center rounded-full border-2 border-card bg-primary/25">
              <Text variant="micro">{initials(profile.name)}</Text>
            </View>
            <View className="-ml-3 size-9 items-center justify-center rounded-full border-2 border-card bg-info/25">
              <Text variant="micro">LS</Text>
            </View>
          </View>
          <Text className="flex-1 font-medium">Switch account</Text>
          <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
        </Pressable>

        <ListGroup title="Your account">
          <ListRow icon={InboxIcon} title="Inbox" value={unread ? `${unread} new` : undefined} href="/notifications" />
          <ListRow icon={HelpCircleIcon} title="Help" href="/help" />
          <ListRow icon={FileTextIcon} title="Statements and reports" href="/statements" />
        </ListGroup>

        <ListGroup title="Settings">
          <ListRow icon={UserRoundPenIcon} title="Profile" detail="Name, email, photo" href="/profile/edit" />
          <ListRow icon={ShieldCheckIcon} title="Account and security" detail="Password, two-factor, app lock" href="/profile/account" />
          <ListRow icon={BellIcon} title="Notifications" detail="What we tell you about" href="/notifications/settings" />
          <ListRow icon={GaugeIcon} title="Limits" detail="Daily and monthly spending" href="/limits" />
          <ListRow icon={GlobeIcon} title="Language" value={language} href="/language" />
          <ListRow icon={PaletteIcon} title="App settings" detail="Appearance, about" href="/profile/settings" />
        </ListGroup>

        <ListGroup>
          <ListRow icon={LogOutIcon} title="Sign out" destructive onPress={() => setAskSignOut(true)} />
        </ListGroup>
      </ScrollView>

      <AlertDialog open={askSignOut} onOpenChange={setAskSignOut}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>You&apos;ll need your email and password to sign in again.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={signOut}>
              <Text>Sign out</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
