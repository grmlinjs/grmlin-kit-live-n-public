import { useActionSheet } from '@expo/react-native-action-sheet';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { router } from 'expo-router';
import { SearchIcon, SettingsIcon, SquarePenIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { deleteChat, groupByDay, newChat, openChat, useChats } from '@/lib/chat/store';
import { initials, useProfile } from '@/lib/sample/profile';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

// The side menu, ChatGPT-style (theme-base.md 5.5): New chat and search at
// the top, past chats by day, and the person at the bottom.
export function ChatDrawerContent({ navigation }: DrawerContentComponentProps) {
  const { chats, currentId } = useChats();
  const profile = useProfile();
  const insets = useSafeAreaInsets();
  const { colors, isDarkColorScheme } = useColorScheme();
  const { showActionSheetWithOptions } = useActionSheet();
  const [query, setQuery] = React.useState('');

  const q = query.trim().toLowerCase();
  const found = q
    ? chats.filter(
        (c) => c.title.toLowerCase().includes(q) || c.messages.some((m) => m.text.toLowerCase().includes(q))
      )
    : chats;
  const groups = groupByDay(found);

  function close() {
    navigation.closeDrawer();
  }

  function chatMenu(chatId: string, title: string) {
    showActionSheetWithOptions(
      {
        title,
        options: ['Delete chat', 'Cancel'],
        destructiveButtonIndex: 0,
        cancelButtonIndex: 1,
        tintColor: colors.foreground,
        containerStyle: { backgroundColor: colors.card },
        titleTextStyle: { color: colors.mutedForeground },
        userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light',
      },
      (i) => {
        if (i === 0) deleteChat(chatId);
      }
    );
  }

  return (
    <View className="flex-1 bg-card" style={{ paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 12) }}>
      <View className="gap-group px-item">
        <Pressable
          onPress={() => {
            newChat();
            close();
          }}
          accessibilityRole="button"
          className="min-h-12 flex-row items-center gap-item rounded-full px-item active:bg-muted">
          <Icon as={SquarePenIcon} size={20} className="text-foreground" />
          <Text className="font-medium">New chat</Text>
        </Pressable>
        <View className="h-11 flex-row items-center gap-group rounded-full bg-muted px-item">
          <Icon as={SearchIcon} size={18} className="text-muted-foreground" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search chats"
            placeholderTextColor={colors.mutedForeground}
            accessibilityLabel="Search chats"
            returnKeyType="search"
            className="flex-1 text-foreground"
            style={{ fontFamily: FONTS.regular, fontSize: 16 }}
          />
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerClassName="gap-item px-item py-item" keyboardShouldPersistTaps="handled">
        {groups.length === 0 ? (
          <Text variant="callout" className="px-item pt-item text-muted-foreground">
            {q ? `No chats match "${query.trim()}".` : 'Your chats appear here.'}
          </Text>
        ) : (
          groups.map((g) => (
            <View key={g.title} className="gap-line">
              <Text variant="caption" className="px-item pb-1 text-muted-foreground">
                {g.title}
              </Text>
              {g.chats.map((c) => {
                const current = c.id === currentId;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => {
                      openChat(c.id);
                      close();
                    }}
                    onLongPress={() => chatMenu(c.id, c.title)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: current }}
                    accessibilityHint="Long-press to delete"
                    className={cn(
                      'min-h-11 justify-center rounded-full px-item active:bg-muted',
                      current && 'bg-muted'
                    )}>
                    <Text numberOfLines={1} className={cn(current && 'font-medium')}>
                      {c.title}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>

      <View className="flex-row items-center gap-group border-t border-hairline border-border px-item pt-item">
        <Pressable
          onPress={() => {
            close();
            router.push('/profile');
          }}
          accessibilityRole="button"
          accessibilityLabel="Profile"
          className="min-w-0 flex-1 flex-row items-center gap-item rounded-full p-1 active:bg-muted">
          <Avatar alt={profile.name} className="size-9">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="micro" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <Text numberOfLines={1} className="flex-1 font-medium">
            {profile.name}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            close();
            router.push('/profile/settings');
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Settings"
          className="size-11 items-center justify-center rounded-full active:bg-muted">
          <Icon as={SettingsIcon} size={20} className="text-muted-foreground" />
        </Pressable>
      </View>
    </View>
  );
}
