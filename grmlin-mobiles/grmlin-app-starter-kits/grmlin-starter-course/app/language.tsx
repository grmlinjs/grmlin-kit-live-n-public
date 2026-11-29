import * as Haptics from 'expo-haptics';
import { CheckIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { LANGUAGES } from '@/lib/learn/data';
import { setLanguage, useLearn } from '@/lib/learn/store';

export default function Language() {
  const { language } = useLearn();
  return (
    <Screen>
      <ListGroup footer="The app's text follows once your translations are added.">
        {LANGUAGES.map(([code, name]) => (
          <ListRow
            key={code}
            title={name}
            detail={code.toUpperCase()}
            onPress={() => {
              Haptics.selectionAsync();
              setLanguage(code);
            }}
            right={language === code ? <Icon as={CheckIcon} size={20} className="text-brand-text" /> : null}
          />
        ))}
      </ListGroup>
    </Screen>
  );
}
