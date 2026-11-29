import * as Haptics from 'expo-haptics';
import { CheckIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { LANGUAGES } from '@/lib/bank/sample';
import { setLanguage, useBank } from '@/lib/bank/store';

// Saves the choice. Translating the app itself needs your strings (i18n).
export default function Language() {
  const { language } = useBank();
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
