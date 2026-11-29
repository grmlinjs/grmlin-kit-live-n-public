// Where the "Native" QR codes point: /showcase/links/<component>. The preview
// app isn't published yet, so every address says so.
import { DownloadAppBanner } from '@docs/components/download-app-banner';

export function meta() {
  return [{ title: 'The Grmlin app is coming - Grmlin React Native' }, { name: 'robots', content: 'noindex' }];
}

export default function ShowcaseLinks() {
  return (
    <main className="flex min-h-svh items-center justify-center p-2">
      <DownloadAppBanner
        size="sm"
        title="The Grmlin app is coming"
        description="Soon you will open this on your phone with the Grmlin preview app. Until then, every component has a live preview in the docs."
      />
    </main>
  );
}
