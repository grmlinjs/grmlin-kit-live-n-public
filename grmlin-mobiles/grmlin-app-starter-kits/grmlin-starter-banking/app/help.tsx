import * as Linking from 'expo-linking';
import { ClockIcon, MailIcon, PhoneIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { FAQ } from '@/lib/bank/sample';

// Your support details. Replace with yours.
const SUPPORT = { email: 'help@example.com', phone: '+18005550199', phoneLabel: '+1 (800) 555-0199' };

export default function Help() {
  return (
    <Screen
      footer={
        <View className="px-screen pb-section">
          <Button size="lg" onPress={() => Linking.openURL(`mailto:${SUPPORT.email}`)}>
            <Icon as={MailIcon} className="text-primary-foreground" />
            <Text>Email us</Text>
          </Button>
        </View>
      }>
      <View className="gap-group">
        <Text variant="callout" className="px-1 font-medium text-muted-foreground">
          Common questions
        </Text>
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
      </View>
      <ListGroup title="Talk to us" footer="We usually answer emails within a few hours.">
        <ListRow icon={MailIcon} title="Email" value={SUPPORT.email} onPress={() => Linking.openURL(`mailto:${SUPPORT.email}`)} />
        <ListRow icon={PhoneIcon} title="Phone" value={SUPPORT.phoneLabel} onPress={() => Linking.openURL(`tel:${SUPPORT.phone}`)} />
        <ListRow icon={ClockIcon} title="Hours" value="24/7" />
      </ListGroup>
    </Screen>
  );
}
