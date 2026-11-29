import type { ImgName } from '@/lib/eats/images';

// The shapes Grmlin Eats works with. Money is whole pence: £12.50 is 1250.

export type CuisineId = 'burgers' | 'pizza' | 'sushi' | 'thai' | 'healthy' | 'mexican' | 'indian' | 'dessert' | 'breakfast';

export type Cuisine = { id: CuisineId; label: string; image: ImgName };

export type Restaurant = {
  id: string;
  name: string;
  cuisine: CuisineId;
  /** "Burgers · American": shown under the name. */
  tags: string;
  image: ImgName;
  rating: number;
  reviews: number;
  /** Minutes, as a range: [20, 30]. */
  eta: [number, number];
  /** Delivery fee in pence. 0 is free delivery. */
  fee: number;
  /** Miles away. */
  miles: number;
  /** A deal on this restaurant, shown as a badge. */
  deal?: string;
  featured?: boolean;
};

export type Choice = { id: string; label: string; /** Extra pence on top of the dish price. */ price: number };

export type Dish = {
  id: string;
  restaurantId: string;
  /** The menu section: "Burgers", "Sides". */
  section: string;
  name: string;
  description: string;
  price: number;
  image: ImgName;
  popular?: boolean;
  veg?: boolean;
  /** Pick one, when the dish has sizes. The first is the default. */
  sizes?: Choice[];
  /** Pick any. */
  extras?: Choice[];
};

/** A dish in the basket, with what she picked. */
export type BasketLine = {
  key: string;
  dishId: string;
  qty: number;
  sizeId?: string;
  extraIds: string[];
  note?: string;
};

export type Address = { id: string; label: string; line: string; city: string };

export type Payment = { id: string; label: string; detail: string; kind: 'apple' | 'card' | 'cash' };

export type Voucher = { code: string; title: string; detail: string; /** Off the food, in pence. */ off?: number; /** Percent off the food. */ percent?: number; /** Free delivery. */ freeDelivery?: boolean; minSpend: number };

export type Speed = 'standard' | 'priority';

export type OrderStatus = 'placed' | 'preparing' | 'on-the-way' | 'delivered';

export type Order = {
  id: string;
  restaurantId: string;
  lines: BasketLine[];
  total: number;
  placedAt: string;
  status: OrderStatus;
  addressId: string;
  /** 1 to 5, once she rates it. */
  rating?: number;
};
