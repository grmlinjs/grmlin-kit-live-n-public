import type { Address, Card, Order, Product, Review, Size } from '@/lib/shoes/types';

// Sample shoes, made up for the starter. Replace with your own server's
// catalogue; the screens read it through the lookups at the bottom.

/** UK 3 to 12, in halves. */
export const ALL_SIZES: Size[] = Array.from({ length: 19 }, (_, i) => 3 + i * 0.5);

const range = (from: number, to: number, skip: Size[] = []) => ALL_SIZES.filter((s) => s >= from && s <= to && !skip.includes(s));

const r = (name: string, rating: number, text: string, daysAgo: number): Review => ({ name, rating, text, daysAgo });

export const PRODUCTS: Product[] = [
  {
    id: 'court',
    name: 'Court Classic',
    category: 'Sneakers',
    colour: 'Sand and bone',
    price: 9500,
    badge: 'Best seller',
    rating: 4.7,
    images: ['court', 'court-close'],
    description: 'A low court shoe in soft suede and smooth leather. Goes with everything, gets better with wear.',
    details: ['Suede and leather upper', 'Cushioned cork footbed', 'Stitched rubber cupsole', 'Made in Portugal'],
    sizes: range(4, 11, [6.5]),
    reviews: [r('Hannah', 5, 'Comfortable from day one. I wear them nearly every day.', 4), r('Marcus', 4, 'Lovely suede. Size up half if you have wide feet.', 12), r('Priya', 5, 'The colour is even better in person.', 30)],
  },
  {
    id: 'white',
    name: 'Cloud Leather',
    category: 'Sneakers',
    colour: 'Off-white',
    price: 12000,
    rating: 4.8,
    images: ['white', 'white-close'],
    description: 'Clean tumbled leather and a thick, soft sole. The white sneaker, done properly.',
    details: ['Tumbled leather upper', 'Perforated toe for air', 'Memory foam insole', 'Waxed cotton laces'],
    sizes: range(3, 12),
    reviews: [r('Tom', 5, 'Best white sneakers I have owned. Easy to clean.', 6), r('Ella', 5, 'Light and soft. Worth it.', 20)],
  },
  {
    id: 'chunky',
    name: 'Prism Runner',
    category: 'Sneakers',
    colour: 'Mint, plum and orange',
    price: 13500,
    badge: 'New',
    rating: 4.5,
    images: ['chunky', 'chunky-close'],
    description: 'Loud colour blocks on a chunky sole. For the days you want people to look at your feet.',
    details: ['Mesh, suede and synthetic upper', 'Sculpted foam midsole', 'Contrast red laces in the box', 'Grippy rubber outsole'],
    sizes: range(5, 11),
    reviews: [r('Jade', 5, 'So many compliments.', 3), r('Leo', 4, 'Bigger than they look, but very comfy.', 9)],
  },
  {
    id: 'knit',
    name: 'Mesh Glide',
    category: 'Running',
    colour: 'Storm grey',
    price: 11000,
    was: 14000,
    badge: 'Sale',
    rating: 4.6,
    images: ['knit', 'knit-close'],
    description: 'A light open-mesh runner that breathes on long days. Springy, flexible, barely there.',
    details: ['Open mesh upper', 'Responsive foam midsole', 'Weighs 240 g (UK 8)', 'Reflective heel tab'],
    sizes: range(4, 12, [9.5, 10]),
    reviews: [r('Sam', 5, 'Feels like nothing on. Great for 10k.', 8), r('Nadia', 4, 'Runs a bit narrow.', 25)],
  },
  {
    id: 'boot',
    name: 'Ridge Boot',
    category: 'Boots',
    colour: 'Dark brown',
    price: 16500,
    rating: 4.9,
    images: ['boot', 'boot-close'],
    description: 'A toe-cap work boot in oiled leather. Built to be resoled and worn for years.',
    details: ['Oiled full-grain leather', 'Goodyear welted, can be resoled', 'Leather lining', 'Commando rubber sole'],
    sizes: range(6, 12),
    reviews: [r('Callum', 5, 'Solid boots. Two weeks to break in, then perfect.', 15), r('Ruth', 5, 'Bought a second pair.', 40)],
  },
  {
    id: 'monk',
    name: 'Double Monk',
    category: 'Smart',
    colour: 'Tan',
    price: 15000,
    rating: 4.6,
    images: ['monk', 'monk-close'],
    description: 'Two buckles, a slim last and a hand-burnished toe. For weddings, interviews and Fridays.',
    details: ['Calf leather upper', 'Burnished by hand', 'Leather sole with rubber heel', 'Comes with shoe bags'],
    sizes: range(6, 11.5),
    reviews: [r('Daniel', 5, 'Smart without trying too hard.', 10)],
  },
  {
    id: 'heel',
    name: 'Point Heel',
    category: 'Heels',
    colour: 'Nude',
    price: 8900,
    rating: 4.4,
    images: ['heel', 'heel-close'],
    description: 'A pointed pump on an 85 mm heel, padded for a full day on your feet.',
    details: ['Pebbled leather upper', '85 mm stiletto heel', 'Padded footbed', 'Leather sole'],
    sizes: range(3, 8),
    reviews: [r('Amira', 5, 'Comfortable for heels. Wore them all night.', 5), r('Grace', 4, 'True to size.', 18)],
  },
];

/** The full-screen home feed: one big photo each. */
export const SLIDES = [
  { productId: 'chunky', kicker: 'New in', title: 'Colour, turned up', text: 'The Prism Runner. Chunky, bright and very comfortable.', image: 'slide-chunky' },
  { productId: 'court', kicker: 'Best seller', title: 'The everyday shoe', text: 'Court Classic in sand suede. Goes with everything.', image: 'slide-court' },
  { productId: 'knit', kicker: 'On sale', title: 'Run light', text: 'Mesh Glide: open, springy, now £30 off.', image: 'slide-knit' },
  { productId: 'boot', kicker: 'Built to last', title: 'Boots for years', text: 'The Ridge Boot, welted and made to be resoled.', image: 'slide-boot' },
] as const;

export const ADDRESSES: Address[] = [
  { id: 'a1', name: 'Home', line: '14 Elm Row', city: 'London', postcode: 'N1 7AA' },
  { id: 'a2', name: 'Work', line: '2 Canal Yard', city: 'London', postcode: 'EC1V 4PW' },
];

export const CARDS: Card[] = [
  { id: 'c1', label: 'Visa', last4: '4242', expiry: '08/28' },
  { id: 'c2', label: 'Mastercard', last4: '5100', expiry: '02/27' },
];

export function makeOrders(now = Date.now()): Order[] {
  const ago = (d: number) => new Date(now - d * 86_400_000).toISOString();
  return [
    { id: 'o2', number: 'GS-10482', lines: [{ key: 'k1', productId: 'white', size: 8, qty: 1 }], total: 12000, shipping: 'standard', placedAt: ago(2), addressId: 'a1', cardId: 'c1' },
    { id: 'o1', number: 'GS-10377', lines: [{ key: 'k2', productId: 'boot', size: 9, qty: 1 }, { key: 'k3', productId: 'knit', size: 9, qty: 1 }], total: 27500, shipping: 'express', placedAt: ago(21), addressId: 'a1', cardId: 'c2' },
  ];
}

export const product = (id: string) => PRODUCTS.find((p) => p.id === id);
