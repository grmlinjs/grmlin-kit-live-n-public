import { AwardIcon, BookOpenIcon, ClockIcon, RefreshCwIcon, TagIcon } from 'lucide-react-native';

import { ListGroup, ListRow } from '@/components/list';
import { Screen } from '@/components/screen';
import { Switch } from '@/components/ui/switch';
import { setNotePref, useLearn } from '@/lib/learn/store';

const PREFS = [
  { key: 'newCourses', title: 'New courses', detail: 'In topics you follow', icon: BookOpenIcon },
  { key: 'updates', title: 'Course updates', detail: 'New lessons in your courses', icon: RefreshCwIcon },
  { key: 'reminders', title: 'Reminders', detail: 'A nudge to keep your streak', icon: ClockIcon },
  { key: 'certificates', title: 'Certificates', detail: 'When you finish a course', icon: AwardIcon },
  { key: 'offers', title: 'Offers', detail: 'News and events', icon: TagIcon },
] as const;

export default function NotificationSettings() {
  const { notePrefs } = useLearn();
  return (
    <Screen>
      <ListGroup title="Tell me about">
        {PREFS.map((p) => (
          <ListRow
            key={p.key}
            icon={p.icon}
            title={p.title}
            detail={p.detail}
            onPress={() => setNotePref(p.key, !notePrefs[p.key])}
            right={<Switch checked={notePrefs[p.key]} onCheckedChange={(on) => setNotePref(p.key, on)} accessibilityLabel={p.title} />}
          />
        ))}
      </ListGroup>
    </Screen>
  );
}
