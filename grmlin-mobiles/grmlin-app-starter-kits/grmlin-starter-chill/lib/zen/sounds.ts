import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useEffect } from 'react';

// The starter's sounds (assets/haptics). Replace intro-1 with your real session
// audio: one file per session, played by the same player.
export const SOUNDS = {
  ambient: require('@/assets/haptics/intro-1.mp3'),
  start: require('@/assets/haptics/intro-2.mp3'),
  done: require('@/assets/haptics/swoosh-1.mp3'),
} as const;

/** Play even with the phone on silent, as meditation apps do. Call once. */
export function useMeditationAudio() {
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false }).catch(() => {});
  }, []);
}

/** A one-off sound (the finish chime). */
export function useChime(source: number) {
  const player = useAudioPlayer(source);
  return () => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // No sound is better than a crash.
    }
  };
}
