// Where "open it on your phone" goes. There's no Grmlin preview app yet, so the
// QR codes open a page on this site that says it's coming, and the store
// buttons go nowhere. When the app is published, change these three lines.
export const APP_LINK_BASE = 'https://react-native.grmlin.org/showcase/links';
export const APP_STORE_URL = '#';
export const PLAY_STORE_URL = '#';

export const appLink = (name: string) => `${APP_LINK_BASE}/${name}`;
