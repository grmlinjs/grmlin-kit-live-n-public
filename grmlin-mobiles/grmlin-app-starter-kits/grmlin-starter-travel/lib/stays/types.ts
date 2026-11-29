import type { ImgName } from '@/lib/stays/images';

// The shapes Grmlin Stays works with. Money is whole pence (£120 is 12000).
// Days are local calendar days, 'YYYY-MM-DD'.

export type Day = string;

export const KINDS = [
  { value: 'all', label: 'All' },
  { value: 'cabin', label: 'Cabins' },
  { value: 'beach', label: 'By the sea' },
  { value: 'pool', label: 'Pools' },
  { value: 'city', label: 'City' },
  { value: 'country', label: 'Countryside' },
] as const;
export type Kind = Exclude<(typeof KINDS)[number]['value'], 'all'>;

export type Review = { name: string; rating: number; text: string; when: string };

export type Host = { name: string; years: number; superhost?: boolean };

export type Stay = {
  id: string;
  title: string;
  /** "Lake District, England" */
  place: string;
  kind: Kind;
  /** Per night. */
  price: number;
  cleaning: number;
  rating: number;
  reviewCount: number;
  images: ImgName[];
  host: Host;
  guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: Amenity[];
  description: string;
  reviews: Review[];
  /** Where its pin goes on the drawn map, 0 to 1 across and down. */
  pin: [number, number];
};

export type Amenity = 'wifi' | 'kitchen' | 'parking' | 'pool' | 'fireplace' | 'hot-tub' | 'sea-view' | 'washer' | 'workspace' | 'pets' | 'aircon' | 'garden';

export type Experience = {
  id: string;
  title: string;
  place: string;
  /** Per person. */
  price: number;
  rating: number;
  reviewCount: number;
  hours: number;
  image: ImgName;
  host: Host;
  description: string;
  includes: string[];
};

export type Guests = { adults: number; children: number; pets: number };

export type Booking = {
  id: string;
  stayId: string;
  checkIn: Day;
  checkOut: Day;
  guests: Guests;
  total: number;
  /** A code to show the host: "GS7K2Q". */
  code: string;
  bookedAt: string;
};

export type Message = { id: string; from: 'me' | 'host'; text: string; at: string };

export type Thread = { id: string; stayId: string; messages: Message[]; /** The last message she's seen. */ readAt: string };
