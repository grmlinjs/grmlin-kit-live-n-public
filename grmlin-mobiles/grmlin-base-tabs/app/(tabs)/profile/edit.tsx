import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { BottomBar, Screen } from '@/components/screen';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { initials, updateProfile, useProfile } from '@/lib/sample/profile';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EditProfileScreen() {
  const profile = useProfile();
  const [name, setName] = React.useState(profile.name);
  const [email, setEmail] = React.useState(profile.email);
  const [photo, setPhoto] = React.useState(profile.photo);
  const [tried, setTried] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const nameError = name.trim() ? null : 'Add your name.';
  const emailError = EMAIL.test(email.trim()) ? null : "That doesn't look like an email address.";
  const emailChanged = email.trim().toLowerCase() !== profile.email;

  async function pickPhoto() {
    // The photo library needs no permission prompt on iOS or Android.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setPhoto(result.assets[0]!.uri);
  }

  function save() {
    setTried(true);
    if (nameError || emailError) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    // A new email only takes effect once its link is opened (as on the web).
    updateProfile({ name: name.trim(), photo });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaved(true);
    setTimeout(() => router.back(), emailChanged ? 2500 : 700);
  }

  return (
    <Screen
      footer={
        <BottomBar aboveTabBar>
          <Button size="lg" onPress={save} disabled={saved}>
            {saved ? <Icon as={CheckIcon} className="text-primary-foreground" /> : null}
            <Text>{saved ? 'Saved' : 'Save changes'}</Text>
          </Button>
        </BottomBar>
      }>
      <View className="items-center gap-item">
        <Avatar alt={name || 'Your photo'} className="size-24">
          {photo ? <AvatarImage source={{ uri: photo }} /> : null}
          <AvatarFallback>
            <Text variant="title" className="text-muted-foreground">
              {initials(name || '?')}
            </Text>
          </AvatarFallback>
        </Avatar>
        <View className="flex-row gap-group">
          <Button size="sm" variant="secondary" onPress={pickPhoto}>
            <Text>{photo ? 'Change photo' : 'Add a photo'}</Text>
          </Button>
          {photo ? (
            <Button size="sm" variant="ghost" onPress={() => setPhoto(null)}>
              <Text>Remove</Text>
            </Button>
          ) : null}
        </View>
      </View>

      <View className="gap-item">
        <View className="gap-group">
          <Label nativeID="name">Name</Label>
          <Input
            aria-labelledby="name"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            className={tried && nameError ? 'border-destructive' : undefined}
          />
          {tried && nameError ? (
            <Text variant="callout" className="text-destructive">
              {nameError}
            </Text>
          ) : null}
        </View>

        <View className="gap-group">
          <Label nativeID="email">Email</Label>
          <Input
            aria-labelledby="email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            className={tried && emailError ? 'border-destructive' : undefined}
          />
          {tried && emailError ? (
            <Text variant="callout" className="text-destructive">
              {emailError}
            </Text>
          ) : (
            <Text variant="callout" className="text-muted-foreground">
              {saved && emailChanged
                ? `Link sent to ${email.trim().toLowerCase()}. Your email changes once you open it.`
                : emailChanged
                  ? "We'll email a link to the new address. It changes once you open it."
                  : 'Where we send sign-in links and receipts.'}
            </Text>
          )}
        </View>
      </View>
    </Screen>
  );
}
