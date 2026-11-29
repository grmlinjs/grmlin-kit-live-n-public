// The free React Native starter kits on grmlin.org, on the kit's home page.
// The apps are built with this kit; their pages (screenshots, what's inside,
// the GitHub link) live on grmlin.org/react-native-starter-kits. Keep this
// list in step with grmlin-free/app/data/library.ts.
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';

const BASE = 'https://grmlin.org/react-native-starter-kits';

const KITS = [
  { slug: 'grmlin-ai-chat', name: 'AI Chat', line: 'An AI assistant: chats, models, suggestions' },
  { slug: 'grmlin-banking', name: 'Banking', line: 'Balance, cards, payments and statements' },
  { slug: 'grmlin-calm', name: 'Calm', line: 'Meditation, sleep and breathing' },
  { slug: 'grmlin-learn', name: 'Learn', line: 'Online courses, lessons and progress' },
  { slug: 'grmlin-eats', name: 'Eats', line: 'Food delivery with live tracking' },
  { slug: 'grmlin-get-fit', name: 'Get Fit', line: 'Habits, weigh-ins and food, kindly' },
  { slug: 'grmlin-shoes', name: 'Shoes', line: 'A store: feed, shop, bag, checkout' },
  { slug: 'grmlin-stays', name: 'Stays', line: 'Holiday stays: dates, trips, host chat' },
];

export function StarterKitsSection() {
  return (
    <section aria-labelledby="starter-kits" className="mx-auto w-full max-w-(--fd-layout-width) px-4 pb-12">
      <div className="border-x border-b border-(--grm-line)">
        <div className="flex flex-col gap-4 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-10">
          <div className="max-w-2xl space-y-3">
            <p className="grm-label text-(--grm-brand-text)">Free · MIT</p>
            <h2 id="starter-kits" className="text-4xl font-semibold tracking-tight md:text-5xl">
              Free starter kits, built with this kit
            </h2>
            <p className="text-fd-muted-foreground text-lg">
              Eight finished-looking Expo apps and three blank starters. Open one in Expo Go and make it yours.
            </p>
          </div>
          <a href={BASE} className="grm-button primary shrink-0">
            See them all <ArrowRightIcon className="size-4" />
          </a>
        </div>
        <ul className="grid gap-px border-t border-(--grm-line) bg-(--grm-line) sm:grid-cols-2 lg:grid-cols-4">
          {KITS.map((k) => (
            <li key={k.slug} className="bg-fd-background flex">
              <a href={`${BASE}/${k.slug}`} className="group hover:bg-fd-accent flex flex-1 flex-col gap-1 px-5 py-5">
                <span className="flex items-center justify-between gap-2 text-lg font-semibold">
                  Grmlin {k.name}
                  <ArrowUpRightIcon className="size-4 shrink-0 opacity-60 group-hover:opacity-100" aria-hidden />
                </span>
                <span className="text-fd-muted-foreground text-sm">{k.line}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
