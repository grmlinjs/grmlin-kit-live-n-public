import { seo } from '@docs/lib/seo';

// For the preview app's store listing, not for search.
export function meta() {
  return seo({ title: 'Support · Grmlin React Native app', description: 'The Grmlin React Native preview app.', path: '/showcase/support', noindex: true });
}

export default function ShowcaseSupport() {
  return (
    <div className="prose mx-auto max-w-3xl px-4 py-24">
      <h1>Support</h1>
      <p>
        The Grmlin React Native preview app is on its way. When it&apos;s published, this page will
        say how to get help with it.
      </p>
      <p>
        Until then, every component has a live preview and its code in the <a href="/docs">docs</a>,
        and the rest of Grmlin is documented at{' '}
        <a href="https://docs.grmlin.org">docs.grmlin.org</a>.
      </p>
    </div>
  );
}
