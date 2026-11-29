import { PLAY_STORE_URL } from '@docs/lib/app-links';

export function PlayStoreButton() {
  return (
    <a
      href={PLAY_STORE_URL}
      title="Coming soon"
      target="_blank"
      className="relative aspect-[16/5] h-10 rounded-sm sm:h-12">
      <img
        alt="Get it on Google Play"
        src="/google-play-badge.png"
        className="absolute inset-0 size-full object-contain"
      />
    </a>
  );
}
