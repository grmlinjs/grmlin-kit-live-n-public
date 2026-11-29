import type { Amenity, Booking, Experience, Review, Stay, Thread } from '@/lib/stays/types';

// Sample stays and experiences, made up for the starter. Replace with your
// own server's listings; the screens read them through the lookups below.

const rv = (name: string, rating: number, text: string, when: string): Review => ({ name, rating, text, when });

const COMMON: Amenity[] = ['wifi', 'kitchen', 'washer'];

export const STAYS: Stay[] = [
  {
    id: 's1', title: 'Lakeside cabin', place: 'Lake District, England', kind: 'cabin', price: 14500, cleaning: 4000, rating: 4.96, reviewCount: 212,
    images: ['cabin-lake', 'bed-view', 'living-warm'], host: { name: 'Eleanor', years: 6, superhost: true }, guests: 4, bedrooms: 2, beds: 2, baths: 1,
    amenities: [...COMMON, 'fireplace', 'hot-tub', 'parking'], pin: [0.36, 0.3],
    description: 'A timber cabin a short walk from the water. Wood burner, hot tub under the trees, and fells out of every window. Boats to hire in the village.',
    reviews: [rv('Tom', 5, 'Woke up to mist on the lake. Magic.', 'March'), rv('Aisha', 5, 'Spotless, cosy, and the hot tub at night was the best part.', 'February'), rv('Ben', 4, 'Lovely spot. The track down is bumpy.', 'January')],
  },
  {
    id: 's2', title: 'Snowy pine lodge', place: 'Cairngorms, Scotland', kind: 'cabin', price: 18000, cleaning: 5000, rating: 4.9, reviewCount: 98,
    images: ['lodge-snow', 'bedroom-orange', 'kitchen-white'], host: { name: 'Callum', years: 4, superhost: true }, guests: 6, bedrooms: 3, beds: 4, baths: 2,
    amenities: [...COMMON, 'fireplace', 'parking', 'pets'], pin: [0.33, 0.14],
    description: 'A big lodge by a frozen pond, deep in the pines. Ski lifts 20 minutes away, a drying room for wet gear and a fire that never goes out.',
    reviews: [rv('Fiona', 5, 'Like a Christmas card. The dog loved it too.', 'December'), rv('Raj', 5, 'Great base for skiing.', 'January')],
  },
  {
    id: 's3', title: 'Little red hut', place: 'Isle of Skye, Scotland', kind: 'country', price: 9500, cleaning: 2500, rating: 4.88, reviewCount: 341,
    images: ['hut-red', 'bedroom-lamp', 'living-plants'], host: { name: 'Morag', years: 9, superhost: true }, guests: 2, bedrooms: 1, beds: 1, baths: 1,
    amenities: ['wifi', 'kitchen', 'parking', 'garden'], pin: [0.22, 0.12],
    description: 'A tiny crofter’s hut on a wild hillside, wildflowers to the door. Simple, warm, and nothing but sheep and sky for miles.',
    reviews: [rv('Lucy', 5, 'The quietest place I’ve ever slept.', 'June'), rv('Omar', 5, 'Tiny but has everything.', 'May')],
  },
  {
    id: 's4', title: 'Clifftop villa', place: 'Algarve, Portugal', kind: 'pool', price: 32000, cleaning: 8000, rating: 4.93, reviewCount: 76,
    images: ['villa-cliff', 'living-open', 'bedroom-hotel'], host: { name: 'Inês', years: 5, superhost: true }, guests: 8, bedrooms: 4, beds: 5, baths: 4,
    amenities: [...COMMON, 'pool', 'sea-view', 'aircon', 'parking'], pin: [0.14, 0.86],
    description: 'Glass, white stone and a long pool that runs to the edge of the cliff. Steps down to a small cove. Sunsets on the terrace.',
    reviews: [rv('Hannah', 5, 'The pool! The view! We didn’t want to leave.', 'August'), rv('Marco', 5, 'Perfect for a big family.', 'July')],
  },
  {
    id: 's5', title: 'Garden house with pool', place: 'Mallorca, Spain', kind: 'pool', price: 24000, cleaning: 6000, rating: 4.81, reviewCount: 133,
    images: ['house-pool', 'living-teal', 'bedroom-classic'], host: { name: 'Jaume', years: 7 }, guests: 6, bedrooms: 3, beds: 3, baths: 2,
    amenities: [...COMMON, 'pool', 'garden', 'aircon', 'parking'], pin: [0.38, 0.8],
    description: 'A white house in an orange grove, with palms, a big pool and the old town ten minutes by bike.',
    reviews: [rv('Grace', 5, 'Fresh oranges from the garden every morning.', 'May'), rv('Sven', 4, 'Gorgeous. Bring mosquito spray.', 'June')],
  },
  {
    id: 's6', title: 'The glass house', place: 'Cotswolds, England', kind: 'country', price: 27500, cleaning: 6000, rating: 4.97, reviewCount: 54,
    images: ['glass-house', 'house-timber', 'chair-yellow'], host: { name: 'Oliver', years: 3, superhost: true }, guests: 6, bedrooms: 3, beds: 3, baths: 3,
    amenities: [...COMMON, 'fireplace', 'workspace', 'garden', 'parking'], pin: [0.38, 0.46],
    description: 'An architect’s house under an old oak, all glass and timber. Rolling hills, a pub at the bottom of the lane.',
    reviews: [rv('Priya', 5, 'Like living in a magazine.', 'April')],
  },
  {
    id: 's7', title: 'Pool lodge by the beach', place: 'Koh Samui, Thailand', kind: 'beach', price: 16000, cleaning: 3000, rating: 4.86, reviewCount: 402,
    images: ['lodge-pool', 'deck-sea', 'resort-pool'], host: { name: 'Niran', years: 8, superhost: true }, guests: 4, bedrooms: 2, beds: 2, baths: 2,
    amenities: ['wifi', 'pool', 'sea-view', 'aircon'], pin: [0.9, 0.9],
    description: 'A teak lodge with a shared pool and a deck over the sea. Breakfast is brought to you. Snorkelling right off the beach.',
    reviews: [rv('Emily', 5, 'Paradise. The staff were so kind.', 'February'), rv('Kai', 5, 'Best breakfast view in the world.', 'January')],
  },
  {
    id: 's8', title: 'White villa', place: 'Ibiza, Spain', kind: 'pool', price: 38000, cleaning: 9000, rating: 4.89, reviewCount: 61,
    images: ['villa-white', 'villa-terrace', 'bedroom-wood'], host: { name: 'Lucía', years: 4 }, guests: 10, bedrooms: 5, beds: 6, baths: 5,
    amenities: [...COMMON, 'pool', 'sea-view', 'aircon', 'parking', 'garden'], pin: [0.44, 0.84],
    description: 'A bright modern villa above a quiet bay. Infinity pool, outdoor kitchen, and room for everyone.',
    reviews: [rv('Jack', 5, 'The ultimate group holiday house.', 'September')],
  },
  {
    id: 's9', title: 'Bright flat in Alfama', place: 'Lisbon, Portugal', kind: 'city', price: 9800, cleaning: 3000, rating: 4.84, reviewCount: 518,
    images: ['flat-bright', 'flat-blue', 'dining-bay'], host: { name: 'Rita', years: 10, superhost: true }, guests: 3, bedrooms: 1, beds: 2, baths: 1,
    amenities: [...COMMON, 'workspace', 'aircon'], pin: [0.12, 0.78],
    description: 'A sunny top-floor flat on a cobbled street, the tram rattling past. Cafés below, the castle above.',
    reviews: [rv('Sophie', 5, 'Perfect location, lovely host.', 'October'), rv('Ade', 4, 'Lots of stairs, but worth it.', 'September')],
  },
  {
    id: 's10', title: 'Riverside loft', place: 'Porto, Portugal', kind: 'city', price: 11500, cleaning: 3500, rating: 4.79, reviewCount: 287,
    images: ['loft-red', 'living-art', 'kitchen-white'], host: { name: 'Tiago', years: 5 }, guests: 4, bedrooms: 2, beds: 2, baths: 1,
    amenities: [...COMMON, 'workspace'], pin: [0.13, 0.7],
    description: 'A loft in a restored warehouse by the river. Walk to the wine cellars over the bridge.',
    reviews: [rv('Mia', 5, 'Great light and a great bed.', 'November')],
  },
  {
    id: 's11', title: 'Farmhouse with a porch', place: 'Cornwall, England', kind: 'beach', price: 17500, cleaning: 5000, rating: 4.92, reviewCount: 166,
    images: ['farmhouse', 'porch-blue', 'living-warm'], host: { name: 'Jenna', years: 6, superhost: true }, guests: 8, bedrooms: 4, beds: 5, baths: 3,
    amenities: [...COMMON, 'garden', 'parking', 'pets', 'fireplace'], pin: [0.26, 0.52],
    description: 'A big old farmhouse ten minutes from the surf. Porch swing, a huge kitchen table and fields for the dog.',
    reviews: [rv('Noah', 5, 'Two families, zero arguments. Room for all.', 'August')],
  },
  {
    id: 's12', title: 'Forest cottage', place: 'New Forest, England', kind: 'cabin', price: 12000, cleaning: 3500, rating: 4.87, reviewCount: 190,
    images: ['cottage-wood', 'bedroom-lamp', 'living-plants'], host: { name: 'Harriet', years: 4 }, guests: 4, bedrooms: 2, beds: 3, baths: 1,
    amenities: [...COMMON, 'fireplace', 'pets', 'garden'], pin: [0.42, 0.52],
    description: 'A brick cottage at the edge of the trees, ponies at the gate. Cycle paths from the door.',
    reviews: [rv('Isla', 5, 'Ponies outside the window every morning!', 'May')],
  },
];

export const EXPERIENCES: Experience[] = [
  { id: 'x1', title: 'Cook a Portuguese feast', place: 'Lisbon', price: 6500, rating: 4.97, reviewCount: 320, hours: 3, image: 'do-cooking', host: { name: 'Rita', years: 5 }, description: 'Shop the market, then cook four dishes in a home kitchen. Wine included.', includes: ['Market tour', 'All ingredients', 'Dinner and wine', 'Recipes to take home'] },
  { id: 'x2', title: 'Learn to surf', place: 'Cornwall', price: 4500, rating: 4.9, reviewCount: 210, hours: 2, image: 'do-surf', host: { name: 'Jenna', years: 8 }, description: 'Small groups, warm wetsuits, and patient coaching. Most people stand up on day one.', includes: ['Board and wetsuit', 'Coaching', 'Hot chocolate after'] },
  { id: 'x3', title: 'Hike to the ridge', place: 'Lake District', price: 3500, rating: 4.95, reviewCount: 145, hours: 5, image: 'do-hike', host: { name: 'Eleanor', years: 6 }, description: 'A guided day on the fells with the best views in England and a pub at the end.', includes: ['Guide', 'Packed lunch', 'Poles if you want them'] },
  { id: 'x4', title: 'Wine cellar tasting', place: 'Porto', price: 3000, rating: 4.88, reviewCount: 402, hours: 2, image: 'do-wine', host: { name: 'Tiago', years: 4 }, description: 'Six wines in a cellar under the river, with cheese and stories.', includes: ['Six wines', 'Cheese board'] },
  { id: 'x5', title: 'Boat out on the lake', place: 'Lake District', price: 4000, rating: 4.92, reviewCount: 88, hours: 2, image: 'do-boat', host: { name: 'Ben', years: 3 }, description: 'Row out to a quiet island for a picnic and a swim.', includes: ['Boat', 'Picnic', 'Life jackets'] },
  { id: 'x6', title: 'Coast road trip', place: 'Algarve', price: 8500, rating: 4.85, reviewCount: 64, hours: 7, image: 'do-roadtrip', host: { name: 'Inês', years: 5 }, description: 'A day in a camper van along the coast: hidden beaches, a fishing village lunch, a cliff sunset.', includes: ['Driver and van', 'Lunch', 'Snorkel gear'] },
];

export const PLACES = [
  { name: 'London', image: 'city-london' },
  { name: 'Paris', image: 'city-paris' },
  { name: 'Lisbon', image: 'city-lisbon' },
  { name: 'Porto', image: 'city-porto' },
  { name: 'Rome', image: 'city-rome' },
  { name: 'Venice', image: 'city-venice' },
] as const;

// Past and coming trips, made from today so they always line up.
export function makeBookings(today: Date = new Date()): Booking[] {
  const day = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  return [
    { id: 'b1', stayId: 's9', checkIn: day(18), checkOut: day(22), guests: { adults: 2, children: 0, pets: 0 }, total: 0, code: 'GS7K2Q', bookedAt: new Date(today.getTime() - 5 * 86_400_000).toISOString() },
    { id: 'b2', stayId: 's3', checkIn: day(-60), checkOut: day(-57), guests: { adults: 2, children: 0, pets: 0 }, total: 0, code: 'GS4M8P', bookedAt: new Date(today.getTime() - 120 * 86_400_000).toISOString() },
  ];
}

export function makeThreads(now = Date.now()): Thread[] {
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();
  return [
    {
      id: 't1', stayId: 's9', readAt: ago(300),
      messages: [
        { id: 'm1', from: 'me', text: 'Hi Rita! Is there somewhere to leave bags before check-in?', at: ago(400) },
        { id: 'm2', from: 'host', text: 'Hello Maya! Yes, the café downstairs keeps them for my guests. Just say my name.', at: ago(380) },
        { id: 'm3', from: 'host', text: 'I’ll send the door code the day before you arrive.', at: ago(60) },
      ],
    },
    {
      id: 't2', stayId: 's3', readAt: ago(90_000),
      messages: [
        { id: 'm4', from: 'host', text: 'Thanks for staying, Maya. Come back for the northern lights!', at: ago(90_000) },
      ],
    },
  ];
}

export const stay = (id: string) => STAYS.find((s) => s.id === id);
export const experience = (id: string) => EXPERIENCES.find((x) => x.id === id);
