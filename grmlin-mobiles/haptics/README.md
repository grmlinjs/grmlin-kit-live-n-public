# Haptics: feedback sounds

Short sounds to pair with haptic feedback (a buzz you hear as well as feel): an intro, a second
intro and a swoosh. Every app has a copy in `assets/haptics/`. Use them, swap them, or delete
them; nothing breaks if they're gone, except Grmlin Calm, which plays them in its sessions
(`lib/zen/sounds.ts`).

| File | Use it for |
| --- | --- |
| `intro-1.mp3` | Opening the app, or the start of something longer |
| `intro-2.mp3` | A shorter start: a session, a step |
| `swoosh-1.mp3` | Done: sent, saved, completed |

Play one with [expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/), and pair it with
[expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/):

```tsx
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const swoosh = useAudioPlayer(require('@/assets/haptics/swoosh-1.mp3'));

function onDone() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  swoosh.seekTo(0);
  swoosh.play();
}
```

Part of Grmlin, MIT licensed like the rest of the repo.
