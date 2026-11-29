import { Text, View } from 'react-native';

// Stand-in until step 4 (the frame) builds the real Home screen. For now it
// shows the theme: the fonts, the text sizes and the green.
export default function Home() {
  return (
    <View className="flex-1 justify-center gap-section bg-background px-screen">
      <View className="gap-group">
        <Text className="font-display text-display text-foreground">Good morning</Text>
        <Text className="font-sans text-body text-muted-foreground">
          Grmlin&apos;s fonts, sizes and colours. Switch your phone to dark mode to see the other
          half.
        </Text>
      </View>

      <View className="gap-item rounded-card border border-border bg-card p-item">
        <Text className="font-semibold text-subheading text-card-foreground">A card</Text>
        <Text className="font-sans text-callout text-muted-foreground">
          Detail text in the muted colour, never faded.
        </Text>
        <Text className="font-medium text-callout text-brand-text">A green link</Text>
      </View>

      <View className="h-[52px] items-center justify-center rounded-full bg-primary">
        <Text className="font-medium text-body text-primary-foreground">Main button</Text>
      </View>
    </View>
  );
}
