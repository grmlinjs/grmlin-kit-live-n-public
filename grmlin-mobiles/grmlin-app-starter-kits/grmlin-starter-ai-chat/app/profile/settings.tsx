import { useActionSheet } from '@expo/react-native-action-sheet';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import {
  CheckIcon,
  FileTextIcon,
  InfoIcon,
  LockIcon,
  MonitorSmartphoneIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
  Trash2Icon,
} from 'lucide-react-native';
import * as React from 'react';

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
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { setAppearance, useAppearance, type Appearance } from '@/lib/appearance';
import { MODELS, modelName } from '@/lib/chat/models';
import { deleteAllChats, setDefaultModel, useChats } from '@/lib/chat/store';
import { APP_LINKS } from '@/lib/sample/app';
import { useColorScheme } from '@/lib/useColorScheme';

const APPEARANCE: { value: Appearance; title: string; detail?: string; icon: typeof SunIcon }[] = [
  { value: 'system', title: 'System', detail: "Follows your phone's setting", icon: MonitorSmartphoneIcon },
  { value: 'light', title: 'Light', icon: SunIcon },
  { value: 'dark', title: 'Dark', icon: MoonIcon },
];

export default function SettingsScreen() {
  const appearance = useAppearance();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const { chats, defaultModel } = useChats();
  const { showActionSheetWithOptions } = useActionSheet();
  const { colors, isDarkColorScheme } = useColorScheme();
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  function pickModel() {
    const options = [...MODELS.map((m) => m.name), 'Cancel'];
    showActionSheetWithOptions(
      {
        title: 'Model for new chats',
        options,
        cancelButtonIndex: options.length - 1,
        tintColor: colors.foreground,
        containerStyle: { backgroundColor: colors.card },
        titleTextStyle: { color: colors.mutedForeground },
        userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light',
      },
      (i) => {
        const m = MODELS[i ?? -1];
        if (m) setDefaultModel(m.id);
      }
    );
  }

  return (
    <Screen>
      <ListGroup title="Appearance">
        {APPEARANCE.map((a) => (
          <ListRow
            key={a.value}
            icon={a.icon}
            title={a.title}
            detail={a.detail}
            onPress={() => setAppearance(a.value)}
            right={
              appearance === a.value ? (
                <Icon as={CheckIcon} size={20} className="text-brand-text" />
              ) : null
            }
          />
        ))}
      </ListGroup>

      <ListGroup title="Chat">
        <ListRow icon={SparklesIcon} title="Model for new chats" value={modelName(defaultModel)} onPress={pickModel} />
        <ListRow
          icon={Trash2Icon}
          title="Delete all chats"
          destructive
          onPress={() => setConfirmDelete(true)}
          value={chats.length ? String(chats.length) : undefined}
        />
      </ListGroup>

      <ListGroup title="About">
        <ListRow icon={InfoIcon} title="Version" value={version} />
        <ListRow
          icon={FileTextIcon}
          title="Terms"
          onPress={() => WebBrowser.openBrowserAsync(APP_LINKS.terms)}
        />
        <ListRow
          icon={LockIcon}
          title="Privacy policy"
          onPress={() => WebBrowser.openBrowserAsync(APP_LINKS.privacy)}
        />
      </ListGroup>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all chats?</AlertDialogTitle>
            <AlertDialogDescription>
              {chats.length
                ? `All ${chats.length} chat${chats.length === 1 ? '' : 's'} on this phone go. This can't be undone.`
                : 'There are no chats to delete.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={deleteAllChats} disabled={!chats.length} className="bg-destructive">
              <Text className="text-destructive-foreground">Delete all chats</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Screen>
  );
}
