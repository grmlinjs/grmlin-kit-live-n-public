// The sample catalogue. Replace with your own courses (and real lesson videos).
// Durations are whole seconds.

export type CategoryId = 'photo' | 'design' | 'code' | 'writing' | 'cooking' | 'music';

export type Category = { id: CategoryId; title: string; colors: [string, string] };

export const CATEGORIES: Category[] = [
  { id: 'photo', title: 'Photography', colors: ['#1e3a5f', '#7fb3d5'] },
  { id: 'design', title: 'Design', colors: ['#6b5b95', '#cbbdf0'] },
  { id: 'code', title: 'Code', colors: ['#00a63e', '#9be7b4'] },
  { id: 'writing', title: 'Writing', colors: ['#9a3412', '#fdba74'] },
  { id: 'cooking', title: 'Cooking', colors: ['#b45309', '#fde68a'] },
  { id: 'music', title: 'Music', colors: ['#be185d', '#f9a8d4'] },
];

export type Instructor = {
  id: string;
  name: string;
  role: string;
  location: string;
  bio: string;
  specialties: string[];
};

export const INSTRUCTORS: Instructor[] = [
  { id: 'i1', name: 'Jeremy Jones', role: 'Photographer', location: 'New York, USA', bio: 'Landscape and portrait photographer for 15 years. Teaches the craft the way he learned it: shoot, look, adjust, repeat.', specialties: ['Photography', 'Lightroom', 'Editing', 'Light'] },
  { id: 'i2', name: 'Maya Okafor', role: 'Product designer', location: 'London, UK', bio: 'Designs apps used by millions. Believes good design is mostly good decisions, made early and explained clearly.', specialties: ['UI design', 'UX research', 'Figma', 'Typography'] },
  { id: 'i3', name: 'Luis Ortega', role: 'Software engineer', location: 'Madrid, Spain', bio: 'Builds web and mobile apps, and has taught thousands to code. Small steps, real projects, no jargon.', specialties: ['JavaScript', 'React Native', 'TypeScript'] },
  { id: 'i4', name: 'Aimee Dove', role: 'Writer and chef', location: 'Melbourne, Australia', bio: 'Food writer and recipe developer. Teaches writing and cooking the same way: taste as you go.', specialties: ['Copywriting', 'Recipes', 'Storytelling'] },
];

export type Lesson = { id: string; title: string; seconds: number };
export type Unit = { id: string; title: string; lessons: Lesson[] };
export type Exercise = { id: string; title: string; brief: string };
export type Review = { name: string; rating: number; text: string; date: string };

export type Course = {
  id: string;
  title: string;
  category: CategoryId;
  instructorId: string;
  rating: number;
  reviewCount: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  description: string;
  units: Unit[];
  exercises: Exercise[];
  resources: string[];
  featured?: boolean;
  popular?: boolean;
  isNew?: boolean;
};

let n = 0;
const lesson = (title: string, min: number, sec = 0): Lesson => ({ id: `l${++n}`, title, seconds: min * 60 + sec });
const unit = (title: string, ...lessons: Lesson[]): Unit => ({ id: `u${++n}`, title, lessons });
const ex = (title: string, brief: string): Exercise => ({ id: `e${++n}`, title, brief });

const REVIEWS: Review[] = [
  { name: 'Sam Rivera', rating: 5, text: 'Clear, practical and well paced. I used what I learned the same week.', date: '2026-10-12' },
  { name: 'Priya Shah', rating: 4, text: 'Great explanations. The exercises are where it really clicked for me.', date: '2026-10-03' },
  { name: 'Tom Becker', rating: 5, text: 'Exactly the level I needed. Would happily take another course from this teacher.', date: '2026-09-21' },
];
export const reviewsFor = (_c: Course) => REVIEWS;

export const COURSES: Course[] = [
  {
    id: 'c1', title: 'Lightroom masterclass', category: 'photo', instructorId: 'i1', rating: 4.9, reviewCount: 1280, level: 'Beginner', featured: true, popular: true,
    summary: 'Edit photos that look like you remember the moment.',
    description: 'From importing to exporting, learn a calm, repeatable way to edit. You will build presets, fix light and colour, and finish a portfolio of your own photos.',
    units: [
      unit('Getting started', lesson('Welcome and setup', 6, 20), lesson('A tour of Lightroom', 9, 2), lesson('Importing and organising', 7, 40)),
      unit('Light and colour', lesson('Exposure and contrast', 8, 30), lesson('White balance', 7, 10), lesson('Colour grading', 11, 5)),
      unit('Finishing', lesson('Local adjustments', 9, 45), lesson('Presets that save hours', 6, 40), lesson('Export for web and print', 5, 30)),
    ],
    exercises: [ex('Edit one photo three ways', 'Pick a photo you love and make a natural, a moody and a bright version. Note what changed and why.'), ex('Build your first preset', 'Turn your favourite edit into a preset, then apply it to five other photos and fix what does not fit.')],
    resources: ['Practice RAW files (12)', 'Shortcut cheat sheet', 'Preset pack'],
  },
  {
    id: 'c2', title: 'UI design fundamentals', category: 'design', instructorId: 'i2', rating: 4.8, reviewCount: 940, level: 'Beginner', featured: true, popular: true,
    summary: 'Design screens people understand at a glance.',
    description: 'Layout, type, colour and spacing, taught through real app screens. Finish with a small app design you can show.',
    units: [
      unit('Foundations', lesson('What good UI does', 7), lesson('Spacing and grids', 10, 15), lesson('Type that reads', 9, 30)),
      unit('Building screens', lesson('Colour with purpose', 8, 20), lesson('Components and states', 12), lesson('Designing a settings screen', 14, 10)),
    ],
    exercises: [ex('Redesign a screen', 'Take one screen from an app you use and redesign it. Write three sentences on what you fixed.')],
    resources: ['Figma starter file', 'Type scale sheet'],
  },
  {
    id: 'c3', title: 'React Native from zero', category: 'code', instructorId: 'i3', rating: 4.9, reviewCount: 2100, level: 'Beginner', popular: true, isNew: true,
    summary: 'Build and ship your first mobile app.',
    description: 'Start with JavaScript basics and finish with an app on your phone. Expo, navigation, lists, forms and storage, one small step at a time.',
    units: [
      unit('The basics', lesson('Setting up Expo', 8), lesson('Components and props', 12, 30), lesson('State and events', 11)),
      unit('Real screens', lesson('Lists that scroll', 10, 20), lesson('Navigation', 13), lesson('Forms and input', 12, 40)),
      unit('Ship it', lesson('Saving data', 9, 50), lesson('Icons and splash', 6), lesson('Builds and the stores', 14)),
    ],
    exercises: [ex('A to-do app', 'Build a list where you can add, tick and delete items. Keep the items after closing the app.'), ex('Add a second screen', 'Open a detail screen when an item is tapped, and pass the item to it.')],
    resources: ['Starter project', 'JavaScript refresher', 'Expo command sheet'],
  },
  {
    id: 'c4', title: 'Copywriting that sells', category: 'writing', instructorId: 'i4', rating: 4.7, reviewCount: 610, level: 'Intermediate', featured: true,
    summary: 'Write words people act on.',
    description: 'Headlines, product pages, emails and ads. Learn the few rules that matter, then practise them on real briefs.',
    units: [
      unit('The rules', lesson('Clear beats clever', 7, 30), lesson('Write for one person', 6, 45)),
      unit('In practice', lesson('Headlines', 9), lesson('Product pages', 11, 20), lesson('Emails that get opened', 10)),
    ],
    exercises: [ex('Ten headlines', 'Write ten headlines for the same product. Pick the best and say why in one line.')],
    resources: ['Headline formulas', 'Example briefs'],
  },
  {
    id: 'c5', title: 'Home cooking basics', category: 'cooking', instructorId: 'i4', rating: 4.8, reviewCount: 1530, level: 'Beginner', featured: true, isNew: true,
    summary: 'Cook simple food well, every day.',
    description: 'Knife skills, heat, seasoning and a handful of recipes you will cook for years.',
    units: [
      unit('Kitchen skills', lesson('Knives without fear', 9), lesson('Heat and pans', 8, 20), lesson('Seasoning to taste', 7)),
      unit('Recipes', lesson('A proper omelette', 6, 30), lesson('Roast vegetables', 7, 45), lesson('One-pan pasta', 9, 10)),
    ],
    exercises: [ex('Cook for someone', 'Cook one recipe from the course for someone else. Ask what they would change.')],
    resources: ['Shopping list', 'Recipe cards (PDF)'],
  },
  {
    id: 'c6', title: 'Portrait photography', category: 'photo', instructorId: 'i1', rating: 4.6, reviewCount: 480, level: 'Intermediate',
    summary: 'Photos of people that feel like them.',
    description: 'Light, posing and conversation. Shoot natural portraits with any camera, indoors or out.',
    units: [
      unit('Light', lesson('Window light', 8), lesson('Open shade outdoors', 7, 20)),
      unit('People', lesson('Putting people at ease', 9, 30), lesson('Posing without posing', 10)),
    ],
    exercises: [ex('Three portraits', 'Photograph the same person in three kinds of light. Pick your favourite and edit it.')],
    resources: ['Posing guide'],
  },
  {
    id: 'c7', title: 'TypeScript for apps', category: 'code', instructorId: 'i3', rating: 4.7, reviewCount: 720, level: 'Intermediate',
    summary: 'Catch bugs before your users do.',
    description: 'Types for real app code: props, data from servers, and forms. Less theory, more fixing.',
    units: [
      unit('Types', lesson('Why types', 6), lesson('Objects and unions', 11, 40)),
      unit('In apps', lesson('Typing components', 10, 10), lesson('Data from a server', 12, 30)),
    ],
    exercises: [ex('Type an old project', 'Add types to a small JavaScript project and fix every error it finds.')],
    resources: ['Type cheat sheet'],
  },
  {
    id: 'c8', title: 'Sketching for beginners', category: 'design', instructorId: 'i2', rating: 4.9, reviewCount: 860, level: 'Beginner', popular: true,
    summary: 'Draw ideas quickly and without worry.',
    description: 'Lines, shapes and simple shading. Ten minutes a day is enough to see a difference.',
    units: [
      unit('Warm up', lesson('Confident lines', 5, 30), lesson('Shapes everywhere', 6, 40)),
      unit('Sketching', lesson('Light and shadow', 8), lesson('Sketching an app idea', 9, 15)),
    ],
    exercises: [ex('A sketch a day', 'Sketch one object a day for a week. Compare day one with day seven.')],
    resources: ['Practice sheets'],
  },
  {
    id: 'c9', title: 'Songwriting', category: 'music', instructorId: 'i4', rating: 4.6, reviewCount: 390, level: 'Beginner', isNew: true,
    summary: 'Finish the songs you start.',
    description: 'Melody, lyrics and structure. Write a complete song by the last lesson.',
    units: [
      unit('Ideas', lesson('Where songs come from', 7), lesson('Hooks', 8, 30)),
      unit('The song', lesson('Verse and chorus', 9, 20), lesson('Finishing', 8, 10)),
    ],
    exercises: [ex('Write a chorus', 'Write a chorus in one sitting. Record it on your phone, even if it is rough.')],
    resources: ['Chord charts'],
  },
  {
    id: 'c10', title: 'Landscape photography', category: 'photo', instructorId: 'i1', rating: 4.9, reviewCount: 1110, level: 'Advanced',
    summary: 'Plan, shoot and edit the big view.',
    description: 'Scouting, timing, composition and editing for landscapes that stop people scrolling.',
    units: [
      unit('Planning', lesson('Scouting a place', 9), lesson('Weather and timing', 8, 30)),
      unit('Shooting', lesson('Composition', 11, 15), lesson('Long exposures', 10, 40), lesson('Editing the sky', 9)),
    ],
    exercises: [ex('Golden hour', 'Shoot the same place at midday and at golden hour. Show both side by side.')],
    resources: ['Location planner', 'Filter guide'],
  },
];

export const courseById = (id: string) => COURSES.find((c) => c.id === id);
export const categoryOf = (c: Course) => CATEGORIES.find((x) => x.id === c.category)!;
export const instructorOf = (c: Course) => INSTRUCTORS.find((i) => i.id === c.instructorId)!;
export const lessonsOf = (c: Course) => c.units.flatMap((u) => u.lessons);
export const courseSeconds = (c: Course) => lessonsOf(c).reduce((a, l) => a + l.seconds, 0);

/** 3725 → "1h 2m"; 540 → "9 min". */
export function duration(seconds: number) {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export const TOP_SEARCHES = ['Lightroom', 'React Native', 'Design', 'Cooking', 'Writing'];

export const FAQ = [
  ['How do I start a course?', 'Open any course and tap Enrol. It appears in My courses, where you can pick up where you left off.'],
  ['Do I need to finish lessons in order?', 'No. Lessons are numbered as a suggestion; open any of them.'],
  ['How is my progress counted?', 'A lesson counts as done when you reach its end, or when you mark it done.'],
  ['Can I save courses for later?', 'Yes. Tap the bookmark on a course and pick a list, or make a new one in Saved.'],
  ['How do I contact an instructor?', 'Open their profile from a course page. Contact options depend on the instructor.'],
] as const;

export const LANGUAGES = [
  ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'],
  ['de', 'Deutsch'], ['it', 'Italiano'], ['ar', 'العربية'], ['tr', 'Türkçe'],
] as const;

export const INTERESTS = [
  'Photography', 'Design', 'Code', 'Writing', 'Cooking', 'Music', 'Business', 'Marketing',
  'Illustration', 'Video', 'Data', 'Languages',
] as const;
