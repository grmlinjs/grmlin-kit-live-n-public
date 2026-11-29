import * as Linking from 'expo-linking';
import { MailIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { FAQ } from '@/lib/learn/data';

// Your support address. Replace with yours.
const SUPPORT_EMAIL = 'help@example.com';

export default function Help() {
  return (
    <Screen
      footer={
        <View className="px-screen pb-section">
          <Button size="lg" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
            <Icon as={MailIcon} className="text-primary-foreground" />
            <Text>Email us</Text>
          </Button>
        </View>
      }>
      <View className="rounded-card border border-hairline border-border bg-card px-item">
        <Accordion type="single" collapsible>
          {FAQ.map(([q, a], i) => (
            <AccordionItem key={q} value={q} className={i === FAQ.length - 1 ? 'border-b-0' : undefined}>
              <AccordionTrigger>
                <Text className="flex-1 font-medium">{q}</Text>
              </AccordionTrigger>
              <AccordionContent>
                <Text className="text-muted-foreground">{a}</Text>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </View>
    </Screen>
  );
}
