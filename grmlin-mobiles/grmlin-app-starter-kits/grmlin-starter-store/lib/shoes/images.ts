// Every shoe photo, by name (assets/img/README.md says where each is from).
// Static requires: Metro bundles only what's listed here.
export const IMG = {
  'boot': require('@/assets/img/boot.jpg'),
  'boot-close': require('@/assets/img/boot-close.jpg'),
  'chunky': require('@/assets/img/chunky.jpg'),
  'chunky-close': require('@/assets/img/chunky-close.jpg'),
  'court': require('@/assets/img/court.jpg'),
  'court-close': require('@/assets/img/court-close.jpg'),
  'heel': require('@/assets/img/heel.jpg'),
  'heel-close': require('@/assets/img/heel-close.jpg'),
  'knit': require('@/assets/img/knit.jpg'),
  'knit-close': require('@/assets/img/knit-close.jpg'),
  'monk': require('@/assets/img/monk.jpg'),
  'monk-close': require('@/assets/img/monk-close.jpg'),
  'slide-boot': require('@/assets/img/slide-boot.jpg'),
  'slide-chunky': require('@/assets/img/slide-chunky.jpg'),
  'slide-court': require('@/assets/img/slide-court.jpg'),
  'slide-knit': require('@/assets/img/slide-knit.jpg'),
  'white': require('@/assets/img/white.jpg'),
  'white-close': require('@/assets/img/white-close.jpg'),
} as const;

export type ImgName = keyof typeof IMG;
