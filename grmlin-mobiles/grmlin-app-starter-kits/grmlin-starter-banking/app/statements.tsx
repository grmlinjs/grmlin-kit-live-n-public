import { DownloadIcon, FileTextIcon } from 'lucide-react-native';
import { Share } from 'react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';

export default function Statements() {
  const { statements } = useBank();
  return (
    <Screen>
      <Text className="text-muted-foreground">Monthly statements for your records, your accountant or a mortgage application.</Text>
      {statements.map((g) => (
        <ListGroup key={g.year} title={String(g.year)}>
          {g.items.map((s) => (
            <ListRow
              key={`${g.year}-${s.month}`}
              icon={FileTextIcon}
              title={s.month}
              detail={`${s.transactions} transactions`}
              // A real app downloads the PDF from your server; this shares a line.
              onPress={() => Share.share({ message: `Grmlin Bank statement: ${s.month} ${g.year}` })}
              right={<Icon as={DownloadIcon} size={18} className="text-muted-foreground" />}
            />
          ))}
        </ListGroup>
      ))}
    </Screen>
  );
}
