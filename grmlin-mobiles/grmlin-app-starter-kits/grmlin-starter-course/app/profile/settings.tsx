import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { CheckIcon, RotateCcwIcon, FileTextIcon, InfoIcon, LockIcon, MonitorSmartphoneIcon, MoonIcon, SunIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { setAppearance, useAppearance, type Appearance } from '@/lib/appearance';
import { resetLearn } from '@/lib/learn/store';
import { APP_LINKS } from '@/lib/sample/app';

const APPEARANCE: { value: Appearance; title: string; detail?: string; icon: typeof SunIcon }[] = [
  { value: 'system', title: 'System', detail: "Follows your phone's setting", icon: MonitorSmartphoneIcon },
  { value: 'light', title: 'Light', icon: SunIcon },
  { value: 'dark', title: 'Dark', icon: MoonIcon },
];

export default function SettingsScreen() {
  const appearance = useAppearance();
  const version = Constants.expoConfig?.version ?? '1.0.0';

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

      <ListGroup footer="Puts the sample courses, progress and lists back, as when the app was first opened.">
        <ListRow icon={RotateCcwIcon} title="Reset sample data" onPress={resetLearn} />
      </ListGroup>
    </Screen>
  );
}
