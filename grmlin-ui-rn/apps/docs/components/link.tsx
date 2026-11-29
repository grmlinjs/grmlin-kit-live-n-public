// A link that takes `href`: in-site paths go through React Router (no page
// reload), anything with a scheme (https:, mailto:) is a plain <a>.
import type * as React from 'react';
import { Link as RouterLink } from 'react-router';

export type LinkProps = Omit<React.ComponentProps<'a'>, 'href'> & { href: string };

export function Link({ href, ...props }: LinkProps) {
  if (/^[a-z]+:/i.test(href) || href.startsWith('#')) return <a href={href} {...props} />;
  return <RouterLink to={href} {...props} />;
}
