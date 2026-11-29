import { HeartIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { SessionRow } from '@/components/zen/session-row';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { sessionById } from '@/lib/zen/data';
import { useCalm } from '@/lib/zen/store';

export default function Favorites() {
  const { favorites } = useCalm();
  const list = favorites.map(sessionById).filter((s) => !!s);
  return (
    <Screen>
      {list.length ? (
        <>
          <Text className="text-muted-foreground">Sessions you come back to. Tap the heart to remove one.</Text>
          <Panel>
            {list.map((s, i) => (
              <SessionRow key={s.id} s={s} first={i === 0} unheart />
            ))}
          </Panel>
        </>
      ) : (
        <View className="items-center gap-item py-section">
          <Icon as={HeartIcon} size={32} className="text-muted-foreground" />
          <Text variant="subheading">No favourites yet</Text>
          <Text className="text-center text-muted-foreground">Tap the heart on any session to keep it here.</Text>
        </View>
      )}
    </Screen>
  );
}
