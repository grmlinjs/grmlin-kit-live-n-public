import Constants from 'expo-constants';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { router, usePathname, type Href } from 'expo-router';
import { SettingsIcon, ShieldCheckIcon, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { initials, useProfile } from '@/lib/sample/profile';

// The side menu (theme-base.md 5.5): the person at the top, then the places
// that aren't tabs (a tab is never repeated here), then the app's version.
// Add your app's own places to PLACES.

const PLACES: { title: string; icon: LucideIcon; href: Href; path: string }[] = [
  { title: 'Account', icon: ShieldCheckIcon, href: '/profile/account', path: '/profile/account' },
  { title: 'Settings', icon: SettingsIcon, href: '/profile/settings', path: '/profile/settings' },
];

export function DrawerContent({ navigation }: DrawerContentComponentProps) {
  const profile = useProfile();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  function go(href: Href) {
    navigation.closeDrawer();
    router.navigate(href);
  }

  return (
    <View className="flex-1 bg-card" style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }}>
      <ScrollView contentContainerClassName="gap-section px-item pt-item">
        <Pressable
          onPress={() => go('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Profile"
          className="flex-row items-center gap-item rounded-card p-2 active:bg-muted">
          <Avatar alt={profile.name} className="size-12">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="subheading" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="subheading" numberOfLines={1}>
              {profile.name}
            </Text>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {profile.email}
            </Text>
          </View>
        </Pressable>

        <View className="gap-line">
          {PLACES.map((p) => {
            const current = pathname === p.path;
            return (
              <Pressable
                key={p.path}
                onPress={() => go(p.href)}
                accessibilityRole="button"
                accessibilityState={{ selected: current }}
                className={cn(
                  'min-h-12 flex-row items-center gap-item rounded-full px-item active:bg-muted',
                  current && 'bg-muted'
                )}>
                <Icon
                  as={p.icon}
                  size={20}
                  className={current ? 'text-brand-text' : 'text-muted-foreground'}
                />
                <Text className={cn('font-medium', current && 'text-brand-text')}>{p.title}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <Text variant="caption" className="px-screen text-muted-foreground">
        Version {version}
      </Text>
    </View>
  );
}
