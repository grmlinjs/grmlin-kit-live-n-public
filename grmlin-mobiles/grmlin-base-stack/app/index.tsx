import { LayoutGridIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useProfile } from '@/lib/sample/profile';

// The one main screen of a stack app (theme-base.md 5.2). Replace it with your
// app's own: a chat, a timer, a scanner. Profile is the avatar at the top right.
export default function Home() {
  const profile = useProfile();
  const first = profile.name.split(' ')[0];

  return (
    <Screen>
      <View className="gap-group">
        <Text variant="display">Hello, {first}</Text>
        <Text className="text-muted-foreground">
          Grmlin&apos;s fonts, sizes and colours. Your profile is the circle at the top right.
        </Text>
      </View>

      <View className="gap-item rounded-card border border-hairline border-border bg-card p-item">
        <Text variant="subheading">A card</Text>
        <Text variant="callout" className="text-muted-foreground">
          Detail text in the muted colour, never faded.
        </Text>
        <Text variant="callout" className="font-medium text-brand-text">
          A green link
        </Text>
      </View>

      <ListGroup title="Explore">
        <ListRow icon={LayoutGridIcon} title="Kit" detail="Every component at Grmlin's sizes" href="/kit" />
      </ListGroup>

      <Button size="lg">
        <Text>Main button</Text>
      </Button>
    </Screen>
  );
}
