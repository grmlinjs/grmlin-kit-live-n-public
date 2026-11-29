import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { ArrowUpIcon, CheckIcon, MicIcon, PlusIcon, SquareIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Platform, Pressable, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { send, stop } from '@/lib/chat/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

// The voice button is UI only: "Done" puts this sample in the box. To make it
// real, record with expo-audio and send the file to your server to transcribe.
const SAMPLE_TRANSCRIPT = 'Plan a weekend in Lisbon on a budget.';

function RoundButton({
  icon,
  label,
  onPress,
  filled,
  disabled,
}: {
  icon: typeof PlusIcon;
  label: string;
  onPress: () => void;
  filled?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={label}
      className={cn(
        'size-10 items-center justify-center rounded-full',
        filled ? 'bg-primary active:bg-primary/90' : 'active:bg-muted',
        disabled && 'opacity-40'
      )}>
      <Icon
        as={icon}
        size={20}
        className={filled ? 'text-primary-foreground' : 'text-foreground'}
      />
    </Pressable>
  );
}

function Recording({ onCancel, onDone }: { onCancel: () => void; onDone: () => void }) {
  const [seconds, setSeconds] = React.useState(0);
  const pulse = useSharedValue(1);
  React.useEffect(() => {
    pulse.value = withRepeat(withTiming(0.3, { duration: 700 }), -1, true);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [pulse]);
  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <View className="min-h-14 flex-row items-center gap-group px-2">
      <RoundButton icon={XIcon} label="Cancel recording" onPress={onCancel} />
      <View className="flex-1 flex-row items-center justify-center gap-group">
        <Animated.View style={dot} className="size-2.5 rounded-full bg-destructive" />
        <Text className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
          {time}
        </Text>
        <Text variant="callout" className="text-muted-foreground">
          Listening…
        </Text>
      </View>
      <RoundButton icon={CheckIcon} label="Done recording" onPress={onDone} filled />
    </View>
  );
}

export function ChatComposer({ streaming }: { streaming: boolean }) {
  const { colors } = useColorScheme();
  const [text, setText] = React.useState('');
  const [image, setImage] = React.useState<string | null>(null);
  const [recording, setRecording] = React.useState(false);
  const canSend = !!text.trim() || !!image;

  async function attach() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!result.canceled) setImage(result.assets[0]!.uri);
  }

  function submit() {
    if (!canSend) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    send(text, image ?? undefined);
    setText('');
    setImage(null);
  }

  return (
    <View className="rounded-[26px] border border-hairline border-border bg-card p-1.5">
      {recording ? (
        <Recording
          onCancel={() => setRecording(false)}
          onDone={() => {
            setRecording(false);
            setText((t) => (t ? `${t} ${SAMPLE_TRANSCRIPT}` : SAMPLE_TRANSCRIPT));
          }}
        />
      ) : (
        <>
          {image ? (
            <View className="self-start p-2">
              <Image source={{ uri: image }} className="size-16 rounded-xl" />
              <Pressable
                onPress={() => setImage(null)}
                hitSlop={8}
                accessibilityLabel="Remove photo"
                className="absolute right-0 top-0 size-6 items-center justify-center rounded-full bg-foreground">
                <Icon as={XIcon} size={14} className="text-background" />
              </Pressable>
            </View>
          ) : null}
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message"
            placeholderTextColor={colors.mutedForeground}
            multiline
            accessibilityLabel="Message"
            className="max-h-36 px-3 pt-2.5 text-foreground"
            style={{
              fontFamily: FONTS.regular,
              fontSize: Platform.select({ ios: 17, default: 16 }),
              lineHeight: 22,
              minHeight: 44,
            }}
          />
          <View className="flex-row items-center justify-between">
            <RoundButton icon={PlusIcon} label="Attach a photo" onPress={attach} disabled={streaming} />
            {streaming ? (
              <RoundButton icon={SquareIcon} label="Stop" onPress={stop} filled />
            ) : canSend ? (
              <RoundButton icon={ArrowUpIcon} label="Send" onPress={submit} filled />
            ) : (
              <RoundButton
                icon={MicIcon}
                label="Speak"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setRecording(true);
                }}
              />
            )}
          </View>
        </>
      )}
    </View>
  );
}
