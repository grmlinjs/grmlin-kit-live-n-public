import { seo } from '@docs/lib/seo';

// For the preview app's store listing, not for search.
export function meta() {
  return seo({ title: 'Privacy policy · Grmlin React Native app', description: 'The Grmlin React Native preview app.', path: '/showcase/privacy-policy', noindex: true });
}

export default function ShowcasePrivacyPolicy() {
  return (
    <div className="prose mx-auto max-w-3xl px-4 py-24">
      <h1>Privacy policy</h1>
      <p>
        The Grmlin React Native preview app isn&apos;t published yet. Its privacy policy will be
        here before it is.
      </p>
      <p>
        This website has no accounts and no tracking. It keeps one cookie with your preferences (web
        or native preview, sign-in provider) so the docs remember them.
      </p>
    </div>
  );
}
