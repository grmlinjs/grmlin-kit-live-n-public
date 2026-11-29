import type { Address, Choice, Cuisine, Dish, Order, Payment, Restaurant, Voucher } from '@/lib/eats/types';

// Sample restaurants and menus, made up for the starter. Replace with your
// own server's data; the screens read it through the helpers at the bottom.

export const CUISINES: Cuisine[] = [
  { id: 'burgers', label: 'Burgers', image: 'burger-classic' },
  { id: 'pizza', label: 'Pizza', image: 'pizza-margherita' },
  { id: 'sushi', label: 'Sushi', image: 'sushi' },
  { id: 'thai', label: 'Thai', image: 'pad-thai' },
  { id: 'healthy', label: 'Healthy', image: 'rainbow-bowl' },
  { id: 'mexican', label: 'Mexican', image: 'tacos' },
  { id: 'indian', label: 'Indian', image: 'curry-hero' },
  { id: 'dessert', label: 'Dessert', image: 'donuts' },
  { id: 'breakfast', label: 'Breakfast', image: 'egg-toast' },
];

export const RESTAURANTS: Restaurant[] = [
  { id: 'stack', name: 'Stack & Bun', cuisine: 'burgers', tags: 'Burgers · Shakes', image: 'burger-hero', rating: 4.7, reviews: 1240, eta: [20, 30], fee: 199, miles: 0.8, deal: '20% off', featured: true },
  { id: 'forno', name: 'Forno Verde', cuisine: 'pizza', tags: 'Pizza · Pasta', image: 'pizza-hero', rating: 4.8, reviews: 2110, eta: [25, 35], fee: 0, miles: 1.2, deal: 'Free delivery', featured: true },
  { id: 'koi', name: 'Koi Kitchen', cuisine: 'sushi', tags: 'Sushi · Ramen · Dumplings', image: 'sushi', rating: 4.6, reviews: 860, eta: [30, 40], fee: 249, miles: 2.1, featured: true },
  { id: 'soi', name: 'Soi Seven', cuisine: 'thai', tags: 'Thai · Noodles', image: 'pad-thai', rating: 4.5, reviews: 640, eta: [25, 35], fee: 149, miles: 1.6, deal: '2 for £15' },
  { id: 'green', name: 'Green Bowl Co.', cuisine: 'healthy', tags: 'Bowls · Salads', image: 'rainbow-bowl', rating: 4.8, reviews: 980, eta: [15, 25], fee: 99, miles: 0.5, featured: true },
  { id: 'luna', name: 'Taqueria Luna', cuisine: 'mexican', tags: 'Tacos · Street food', image: 'tacos-hero', rating: 4.4, reviews: 410, eta: [20, 30], fee: 199, miles: 1.4 },
  { id: 'masala', name: 'Masala Road', cuisine: 'indian', tags: 'Curry · Grill', image: 'curry-hero', rating: 4.7, reviews: 1530, eta: [30, 45], fee: 149, miles: 2.4, deal: '£5 off £25' },
  { id: 'sugar', name: 'Sugar & Crumb', cuisine: 'dessert', tags: 'Cakes · Bakery', image: 'cake', rating: 4.9, reviews: 720, eta: [15, 25], fee: 199, miles: 0.9 },
  { id: 'morning', name: 'Morning Co.', cuisine: 'breakfast', tags: 'Brunch · Coffee', image: 'french-toast', rating: 4.6, reviews: 530, eta: [15, 25], fee: 99, miles: 0.7, featured: true },
];

const SIZES = (reg: number, large: number): Choice[] => [
  { id: 'reg', label: 'Regular', price: 0 },
  { id: 'large', label: 'Large', price: large - reg },
];
const BURGER_EXTRAS: Choice[] = [
  { id: 'cheese', label: 'Extra cheese', price: 100 },
  { id: 'bacon', label: 'Smoked bacon', price: 150 },
  { id: 'patty', label: 'Extra patty', price: 300 },
  { id: 'jalapeno', label: 'Jalapeños', price: 50 },
];
const PIZZA_EXTRAS: Choice[] = [
  { id: 'burrata', label: 'Burrata', price: 350 },
  { id: 'chilli', label: 'Chilli oil', price: 50 },
  { id: 'olives', label: 'Olives', price: 100 },
];
const BOWL_EXTRAS: Choice[] = [
  { id: 'avocado', label: 'Avocado', price: 150 },
  { id: 'egg', label: 'Soft egg', price: 100 },
  { id: 'protein', label: 'Double protein', price: 300 },
];

let n = 0;
const d = (restaurantId: string, section: string, name: string, description: string, price: number, image: Dish['image'], more: Partial<Dish> = {}): Dish => ({
  id: `d${++n}`,
  restaurantId,
  section,
  name,
  description,
  price,
  image,
  ...more,
});

export const DISHES: Dish[] = [
  d('stack', 'Burgers', 'The Classic', 'Beef patty, cheddar, pickles, lettuce, tomato and house sauce in a brioche bun.', 1050, 'burger-classic', { popular: true, extras: BURGER_EXTRAS }),
  d('stack', 'Burgers', 'Double Smash', 'Two smashed patties, American cheese, onions and burger sauce.', 1350, 'burger-double', { popular: true, extras: BURGER_EXTRAS }),
  d('stack', 'Burgers', 'Crispy Chicken', 'Buttermilk fried chicken, slaw and garlic mayo.', 1150, 'crispy-chicken', { extras: BURGER_EXTRAS }),
  d('stack', 'Sides', 'Fries', 'Skin-on, sea salt and rosemary.', 400, 'fries', { veg: true, sizes: SIZES(400, 550) }),
  d('stack', 'Drinks', 'Chocolate Shake', 'Thick, with cookie crumb on top.', 550, 'shake', { veg: true }),

  d('forno', 'Pizza', 'Margherita', 'San Marzano tomato, fior di latte, basil. Wood-fired.', 1100, 'pizza-margherita', { popular: true, veg: true, sizes: SIZES(1100, 1450), extras: PIZZA_EXTRAS }),
  d('forno', 'Pizza', 'Garden', 'Peppers, red onion, olives, mozzarella and rocket.', 1250, 'pizza-garden', { veg: true, sizes: SIZES(1250, 1600), extras: PIZZA_EXTRAS }),
  d('forno', 'Pasta', 'Penne Arrabbiata', 'Tomato, garlic and chilli, with parmesan.', 1050, 'penne', { veg: true }),
  d('forno', 'Pasta', 'Beef Ragù Tagliatelle', 'Slow-cooked beef ragù, fresh egg pasta.', 1350, 'tagliatelle', { popular: true }),

  d('koi', 'Sushi', 'Salmon Maki Set', 'Twelve pieces of salmon and avocado maki.', 1200, 'sushi', { popular: true }),
  d('koi', 'Small plates', 'Pork Gyoza', 'Six pan-fried dumplings with ponzu.', 650, 'dumplings'),
  d('koi', 'Ramen', 'Prawn Ramen', 'Rich broth, prawns, soft egg, noodles and spring onion.', 1400, 'ramen', { popular: true }),
  d('koi', 'Ramen', 'Sesame Soba', 'Cold buckwheat noodles, sesame dressing and greens.', 950, 'noodles', { veg: true }),

  d('soi', 'Noodles', 'Prawn Pad Thai', 'Rice noodles, tamarind, peanuts, lime and beansprouts.', 1150, 'pad-thai', { popular: true }),
  d('soi', 'Noodles', 'Chicken Laksa', 'Coconut curry broth, rice noodles, herbs and lime.', 1250, 'laksa'),
  d('soi', 'Curry', 'Red Curry', 'Coconut, Thai basil and vegetables. With jasmine rice.', 1100, 'red-curry', { veg: true }),
  d('soi', 'Drinks', 'Thai Iced Tea', 'Sweet and strong, over ice.', 350, 'iced-tea', { veg: true }),

  d('green', 'Bowls', 'Rainbow Bowl', 'Avocado, chickpeas, sweet potato, greens and tahini.', 950, 'rainbow-bowl', { popular: true, veg: true, extras: BOWL_EXTRAS }),
  d('green', 'Bowls', 'Teriyaki Salmon Bowl', 'Salmon, rice, edamame, pickled cabbage and sesame.', 1250, 'salmon-bowl', { popular: true, extras: BOWL_EXTRAS }),
  d('green', 'Salads', 'Crunchy Asian Salad', 'Shredded veg, herbs, cashews and lime dressing.', 850, 'crunchy-salad', { veg: true, extras: BOWL_EXTRAS }),
  d('green', 'Salads', 'Meatballs and Greens', 'Turkey meatballs on rocket with herb yoghurt.', 1050, 'meatballs'),

  d('luna', 'Tacos', 'Taco Trio', 'Three tacos: pork, chicken and black bean.', 1050, 'tacos', { popular: true }),
  d('luna', 'Tacos', 'Fish Tacos', 'Crispy fish, lime slaw and chipotle mayo.', 1150, 'tacos-hero'),
  d('luna', 'Sides', 'Crispy Chicken Bites', 'With a smoky dip.', 650, 'crispy-chicken'),

  d('masala', 'Curry', 'Curry for Two', 'Butter chicken and chana masala, rice and naan.', 2400, 'curry-hero', { popular: true }),
  d('masala', 'Curry', 'Thali', 'A bit of everything: three curries, dal, rice, roti and pickles.', 1450, 'thali', { popular: true }),
  d('masala', 'Grill', 'Mixed Grill', 'Chicken tikka, lamb kebab and roasted veg.', 1650, 'grill'),

  d('sugar', 'Cakes', 'Chocolate Fudge Cake', 'A thick slice, with ganache.', 550, 'cake', { popular: true, veg: true }),
  d('sugar', 'Bakes', 'Doughnut Box', 'Four doughnuts with sprinkles.', 800, 'donuts', { veg: true }),
  d('sugar', 'Bakes', 'Cookie Bag', 'Six chocolate chip cookies, still soft.', 600, 'cookies', { veg: true }),
  d('sugar', 'Bakes', 'Sourdough Loaf', 'Baked this morning.', 450, 'bread', { veg: true }),
  d('sugar', 'Treats', 'Strawberry Pots', 'Vanilla cream and fresh strawberries.', 500, 'berry-pots', { veg: true }),

  d('morning', 'Brunch', 'French Toast Stack', 'Brioche, banana, blueberries and maple.', 950, 'french-toast', { popular: true, veg: true }),
  d('morning', 'Brunch', 'Egg on Sourdough', 'Fried egg, smashed avocado and chilli.', 850, 'egg-toast', { veg: true }),
  d('morning', 'Brunch', 'Salmon Plate', 'Seared salmon, salsa verde and greens.', 1350, 'salmon-plate'),
  d('morning', 'Coffee', 'Flat White', 'Double shot, oat or dairy.', 340, 'coffee', { veg: true, sizes: SIZES(340, 390) }),
];

export const ADDRESSES: Address[] = [
  { id: 'a1', label: 'Home', line: '14 Elm Row', city: 'London N1' },
  { id: 'a2', label: 'Work', line: '2 Canal Yard, Floor 3', city: 'London EC1' },
];

export const PAYMENTS: Payment[] = [
  { id: 'p1', label: 'Apple Pay', detail: 'Pay on your phone', kind: 'apple' },
  { id: 'p2', label: 'Visa', detail: 'Ending 4242', kind: 'card' },
  { id: 'p3', label: 'Cash', detail: 'Pay the rider', kind: 'cash' },
];

export const VOUCHERS: Voucher[] = [
  { code: 'GRMLIN5', title: '£5 off', detail: 'On orders over £20', off: 500, minSpend: 2000 },
  { code: 'FREEDEL', title: 'Free delivery', detail: 'On orders over £15', freeDelivery: true, minSpend: 1500 },
  { code: 'TREAT10', title: '10% off', detail: 'On any order', percent: 10, minSpend: 0 },
];

/** The rider in the sample tracking. */
export const RIDER = { name: 'Sam', vehicle: 'Bike', rating: 4.9 };

/** Past orders, so Orders and "Order again" have something to show. */
export function makeOrders(now = Date.now()): Order[] {
  const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();
  return [
    { id: 'o3', restaurantId: 'forno', lines: [{ key: 'x1', dishId: 'd6', qty: 1, sizeId: 'large', extraIds: ['burrata'] }, { key: 'x2', dishId: 'd9', qty: 1, extraIds: [] }], total: 3299, placedAt: ago(2), status: 'delivered', addressId: 'a1', rating: 5 },
    { id: 'o2', restaurantId: 'green', lines: [{ key: 'x3', dishId: 'd19', qty: 2, extraIds: ['avocado'] }], total: 2899, placedAt: ago(6), status: 'delivered', addressId: 'a2' },
    { id: 'o1', restaurantId: 'stack', lines: [{ key: 'x4', dishId: 'd2', qty: 1, extraIds: ['bacon'] }, { key: 'x5', dishId: 'd4', qty: 1, sizeId: 'large', extraIds: [] }], total: 2347, placedAt: ago(13), status: 'delivered', addressId: 'a1', rating: 4 },
  ];
}

// ── Lookups ───────────────────────────────────────────────────
export const restaurant = (id: string) => RESTAURANTS.find((r) => r.id === id);
export const dish = (id: string) => DISHES.find((x) => x.id === id);
export const menuOf = (restaurantId: string) => {
  const dishes = DISHES.filter((x) => x.restaurantId === restaurantId);
  const sections = [...new Set(dishes.map((x) => x.section))];
  return sections.map((title) => ({ title, dishes: dishes.filter((x) => x.section === title) }));
};
