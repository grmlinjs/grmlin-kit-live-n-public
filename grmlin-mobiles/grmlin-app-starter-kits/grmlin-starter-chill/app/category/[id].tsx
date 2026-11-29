import { Stack, useLocalSearchParams } from 'expo-router';
import { LeafIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { SessionRow } from '@/components/zen/session-row';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { CATEGORIES, SESSIONS } from '@/lib/zen/data';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = CATEGORIES.find((x) => x.id === id);
  const list = SESSIONS.filter((s) => s.category === id);
  return (
    <Screen>
      <Stack.Screen options={{ title: c?.title ?? 'Sessions' }} />
      <Text className="text-muted-foreground">
        {list.length} session{list.length === 1 ? '' : 's'} to explore
      </Text>
      {list.length ? (
        <Panel>
          {list.map((s, i) => (
            <SessionRow key={s.id} s={s} first={i === 0} />
          ))}
        </Panel>
      ) : (
        <View className="items-center gap-item py-section">
          <Icon as={LeafIcon} size={32} className="text-muted-foreground" />
          <Text className="text-muted-foreground">No sessions here yet.</Text>
        </View>
      )}
    </Screen>
  );
}
