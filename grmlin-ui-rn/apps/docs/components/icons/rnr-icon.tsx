// Grmlin's mark (the mascot), used where the site shows its icon: the app
// banner, the "open on your phone" cards. Kept as RnrIcon so callers don't change.
export function RnrIcon({
  className,
}: {
  className?: string;
  pathClassName?: string;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/mascot.webp" alt="Grmlin" className={className} />;
}
