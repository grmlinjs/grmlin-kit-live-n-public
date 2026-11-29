import {
  DownloadIcon,
  KeyRoundIcon,
  LaptopIcon,
  MailIcon,
  ScanFaceIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  TabletIcon,
  Trash2Icon,
} from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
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
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { setAppLock, useBank } from '@/lib/bank/store';
import { updateProfile, useProfile, type Device } from '@/lib/sample/profile';

const deviceIcon = (d: Device) =>
  d.current ? SmartphoneIcon : d.name.includes('iPad') ? TabletIcon : LaptopIcon;

type Ask = 'download' | 'delete' | 'others' | null;

export default function AccountScreen() {
  const profile = useProfile();
  const { appLock } = useBank();
  const [ask, setAsk] = React.useState<Ask>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const others = profile.devices.filter((d) => !d.current);

  function confirm() {
    if (ask === 'download')
      setNotice(`We're putting your data together. A download link goes to ${profile.email}.`);
    if (ask === 'delete')
      setNotice(`Check ${profile.email}: open the link we sent to delete your account.`);
    if (ask === 'others') {
      updateProfile({ devices: profile.devices.filter((d) => d.current) });
      setNotice('Signed out of your other devices.');
    }
    setAsk(null);
  }

  return (
    <Screen>
      {notice ? (
        <View className="rounded-card border border-hairline border-border bg-card p-item">
          <Text variant="callout">{notice}</Text>
        </View>
      ) : null}

      <ListGroup title="Signing in">
        <ListRow icon={MailIcon} title="Email" value={profile.email} />
        <ListRow icon={KeyRoundIcon} title="Change password" href="/profile/password" />
        <ListRow
          icon={ShieldCheckIcon}
          title="Two-factor sign-in"
          detail="Ask for a code from your authenticator app"
          onPress={() => updateProfile({ twoFactor: !profile.twoFactor })}
          right={
            <Switch
              checked={profile.twoFactor}
              onCheckedChange={(on) => updateProfile({ twoFactor: on })}
              accessibilityLabel="Two-factor sign-in"
            />
          }
        />
        <ListRow
          icon={ScanFaceIcon}
          title="App lock"
          detail="Face ID or your phone's passcode to open the app"
          onPress={() => setAppLock(!appLock)}
          right={<Switch checked={appLock} onCheckedChange={setAppLock} accessibilityLabel="App lock" />}
        />
      </ListGroup>

      <View className="gap-item">
        <ListGroup title="Signed-in devices">
          {profile.devices.map((d) => (
            <ListRow
              key={d.id}
              icon={deviceIcon(d)}
              title={d.name}
              detail={`${d.place} · ${d.lastSeen}`}
              value={d.current ? 'This one' : undefined}
            />
          ))}
        </ListGroup>
        {others.length ? (
          <Button variant="outline" onPress={() => setAsk('others')}>
            <Text>Sign out of other devices</Text>
          </Button>
        ) : null}
      </View>

      <ListGroup
        title="Your data"
        footer="Deleting your account removes your profile, your spaces you own alone, and everything in them.">
        <ListRow icon={DownloadIcon} title="Download my data" onPress={() => setAsk('download')} />
        <ListRow
          icon={Trash2Icon}
          title="Delete my account"
          destructive
          onPress={() => setAsk('delete')}
        />
      </ListGroup>

      <AlertDialog open={ask !== null} onOpenChange={(open) => !open && setAsk(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {ask === 'delete'
                ? 'Delete your account?'
                : ask === 'others'
                  ? 'Sign out of other devices?'
                  : 'Download your data?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {ask === 'delete'
                ? "We'll email you a link. Your account is deleted when you open it, and that can't be undone."
                : ask === 'others'
                  ? `${others.length} other device${others.length === 1 ? '' : 's'} will need to sign in again.`
                  : "We'll email you a link to a file with everything we hold about you."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              onPress={confirm}
              className={ask === 'delete' ? 'bg-destructive' : undefined}>
              <Text className={ask === 'delete' ? 'text-destructive-foreground' : undefined}>
                {ask === 'delete' ? 'Email me the link' : ask === 'others' ? 'Sign them out' : 'Email me the link'}
              </Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Screen>
  );
}
