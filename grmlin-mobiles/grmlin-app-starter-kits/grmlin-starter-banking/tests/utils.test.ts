/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';

import { cn } from '../lib/utils';

describe('cn', () => {
  it('keeps a Grmlin size next to a colour', () => {
    expect(cn('text-body', 'text-muted-foreground')).toBe('text-body text-muted-foreground');
  });
  it('a later size still replaces an earlier one', () => {
    expect(cn('text-base', 'text-callout')).toBe('text-callout');
  });
});
