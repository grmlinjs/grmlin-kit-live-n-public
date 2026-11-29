import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';

/** The inside of a bottom sheet: a title, a line, then whatever it holds. */
export function Sheet({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="gap-section bg-background px-screen pt-section" style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
      <View className="gap-group">
        <Text variant="heading">{title}</Text>
        {description ? <Text className="text-muted-foreground">{description}</Text> : null}
      </View>
      {children}
    </View>
  );
}
