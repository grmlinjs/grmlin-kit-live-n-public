import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('docs/*', 'routes/docs.tsx'),
  route('api/search', 'routes/search.ts'),
  route('sitemap.xml', 'routes/sitemap.ts'),
  route('showcase/links/*', 'routes/showcase-links.tsx'),
  route('showcase/support', 'routes/showcase-support.tsx'),
  route('showcase/privacy-policy', 'routes/showcase-privacy-policy.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
