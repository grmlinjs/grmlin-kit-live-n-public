// The amount keypad's rules, pure so they're tested (tests/bank.test.ts).
// The amount is kept as the text typed ("12.5"), then read as cents.

const MAX_DIGITS = 7; // up to $9,999,999

/** What the amount becomes after a key: a digit, "." or "back". */
export function pressKey(amount: string, key: string): string {
  if (key === 'back') return amount.slice(0, -1);
  if (key === '.') {
    if (amount.includes('.')) return amount;
    return amount === '' ? '0.' : `${amount}.`;
  }
  if (!/^\d$/.test(key)) return amount;
  const [whole = '', frac] = amount.split('.');
  if (frac !== undefined) return frac.length >= 2 ? amount : `${amount}${key}`;
  if (whole === '0') return key; // no "05"
  if (whole.length >= MAX_DIGITS) return amount;
  return `${amount}${key}`;
}

/** "12.5" → 1250 cents; "" → 0. */
export function amountToCents(amount: string) {
  const [whole = '0', frac = ''] = amount.split('.');
  return Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2));
}

/** "1234.5" → "1,234.5" for display while typing (keeps what was typed). */
export function displayAmount(amount: string) {
  if (!amount) return '0';
  const [whole = '0', frac] = amount.split('.');
  const w = Number(whole).toLocaleString('en-US');
  return frac !== undefined ? `${w}.${frac}` : w;
}
