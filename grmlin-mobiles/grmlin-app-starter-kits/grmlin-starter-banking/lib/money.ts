// Money is integer cents (Grmlin's rule 17): never floats. formatCents() is the
// only place cents become a displayed amount.

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(currency: string, cents: boolean) {
  const key = `${currency}:${cents}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : 0,
    });
    formatters.set(key, f);
  }
  return f;
}

/** 123456 → "$1,234.56". `sign`: "+$1,234.56" for money in. `whole`: no cents. */
export function formatCents(
  amountCents: number,
  { currency = 'USD', sign = false, whole = false }: { currency?: string; sign?: boolean; whole?: boolean } = {}
) {
  const text = formatter(currency, !whole).format(Math.abs(amountCents) / 100);
  if (amountCents < 0) return `-${text}`;
  return sign && amountCents > 0 ? `+${text}` : text;
}

/** 570000 → "$5.7k", for chart labels. */
export function formatCompact(amountCents: number) {
  const dollars = amountCents / 100;
  return dollars >= 1000 ? `$${(dollars / 1000).toFixed(1)}k` : `$${Math.round(dollars)}`;
}

/** What someone typed ("12.5", "1,000") → cents, or null if it isn't an amount. */
export function parseCents(text: string): number | null {
  const clean = text.replace(/[,\s$]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(clean)) return null;
  const [whole, frac = ''] = clean.split('.');
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'));
}
