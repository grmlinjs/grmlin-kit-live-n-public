import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { CheckIcon, CopyIcon, ShareIcon } from 'lucide-react-native';
import * as React from 'react';
import { Share, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { BottomBar, Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';

export default function PayLink() {
  const { account } = useBank();
  const [copied, setCopied] = React.useState(false);
  // Your own payment page goes here (your server makes it).
  const link = `https://pay.example.com/${account.handle.replace('@', '')}`;

  return (
    <Screen
      footer={
        <BottomBar>
          <View className="flex-row gap-group">
            <Button
              size="lg"
              variant="secondary"
              className="flex-1"
              onPress={async () => {
                await Clipboard.setStringAsync(link);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}>
              <Icon as={copied ? CheckIcon : CopyIcon} className="text-secondary-foreground" />
              <Text>{copied ? 'Copied' : 'Copy link'}</Text>
            </Button>
            <Button size="lg" className="flex-1" onPress={() => Share.share({ message: `Pay me with Grmlin Bank: ${link}`, url: link })}>
              <Icon as={ShareIcon} className="text-primary-foreground" />
              <Text>Share</Text>
            </Button>
          </View>
        </BottomBar>
      }>
      <View className="items-center gap-group">
        <Text variant="title" className="text-center">
          Get paid by anyone
        </Text>
        <Text className="text-center text-muted-foreground">
          They scan the code or open the link, then pay you with a card or their bank.
        </Text>
      </View>
      <View className="items-center">
        <View className="rounded-[24px] bg-white p-6">
          <QRCode value={link} size={200} color="#18181b" backgroundColor="#ffffff" />
        </View>
      </View>
      <Text selectable className="text-center font-medium text-brand-text">
        {link}
      </Text>
    </Screen>
  );
}
