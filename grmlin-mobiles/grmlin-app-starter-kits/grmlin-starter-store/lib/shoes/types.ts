import type { ImgName } from '@/lib/shoes/images';

// The shapes Grmlin Shoes works with. Money is whole pence: £95.00 is 9500.

export const CATEGORIES = ['All', 'Sneakers', 'Running', 'Boots', 'Smart', 'Heels'] as const;
export type Category = Exclude<(typeof CATEGORIES)[number], 'All'>;

/** UK sizes, halves included: 7.5 is a size. */
export type Size = number;

export type Review = { name: string; rating: number; text: string; daysAgo: number };

export type Product = {
  id: string;
  name: string;
  category: Category;
  colour: string;
  price: number;
  /** The old price when it's on sale. */
  was?: number;
  badge?: 'New' | 'Sale' | 'Best seller';
  rating: number;
  reviews: Review[];
  /** Photos for the carousel, the first on the card. */
  images: ImgName[];
  description: string;
  details: string[];
  /** Sizes in stock. Sizes not listed show as sold out. */
  sizes: Size[];
};

export type BagLine = { key: string; productId: string; size: Size; qty: number };

export type Address = { id: string; name: string; line: string; city: string; postcode: string };

export type Card = { id: string; label: string; last4: string; expiry: string };

export type Shipping = 'standard' | 'express';

export type OrderStatus = 'ordered' | 'packed' | 'shipped' | 'delivered';

export type Order = {
  id: string;
  /** A number to quote: "GS-10482". */
  number: string;
  lines: BagLine[];
  total: number;
  shipping: Shipping;
  placedAt: string;
  addressId: string;
  cardId: string;
};

export type Sort = 'featured' | 'price-low' | 'price-high' | 'rating';

export type Filters = { sort: Sort; sizes: Size[]; maxPrice: number | null };
