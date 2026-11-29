import { Link } from 'react-router';

export function meta() {
  return [{ title: 'Page not found - Grmlin React Native' }, { name: 'robots', content: 'noindex' }];
}

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-2xl font-semibold">That page isn&apos;t here</h1>
      <p className="text-muted-foreground">It may have moved. The docs list every component.</p>
      <Link to="/docs" className="text-primary font-medium underline underline-offset-4">
        Open the docs
      </Link>
    </main>
  );
}
