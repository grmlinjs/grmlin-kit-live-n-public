import type {
  BankCard,
  BankNotification,
  DirectDebit,
  PaymentRequest,
  Recipient,
  Recurring,
  Scheduled,
  Statement,
  Transaction,
} from '@/lib/bank/types';

// Sample data, made relative to today so "Today" and "Yesterday" always make
// sense. Replace with your own server's data; screens only read the store.

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function makeSample(now = Date.now()) {
  const ago = (ms: number) => new Date(now - ms).toISOString();
  const ahead = (days: number) => new Date(now + days * DAY).toISOString();

  const controls = { online: true, stripe: false, contactless: true, chip: true, wallet: true, atm: false };

  const cards: BankCard[] = [
    {
      id: 'c1', brand: 'visa', tone: 'green', type: 'Debit', holder: 'Ada Lovelace',
      number: '4532015112830366', expiry: '01/29', cvv: '123', pin: '4821',
      billing: '21 Baker Street, London NW1 6XE', frozen: false, controls,
    },
    {
      id: 'c2', brand: 'mastercard', tone: 'ink', type: 'Credit', holder: 'Ada Lovelace',
      number: '5425233430109903', expiry: '08/27', cvv: '456', pin: '1937',
      billing: '21 Baker Street, London NW1 6XE', frozen: false, controls: { ...controls, wallet: false },
    },
  ];

  const recipients: Recipient[] = [
    ['r1', 'Sarah Miller', 'Chase', '000123451234', true],
    ['r2', 'Mike Johnson', 'Wells Fargo', '000987659012', true],
    ['r3', 'Emma Davis', 'Bank of America', '000456783456', true],
    ['r4', 'Alex Chen', 'Citi', '000234567890', true],
    ['r5', 'Jessica Alma', 'Bank of America', '000111122323', true],
    ['r6', 'Tom Wilson', 'Capital One', '000555566781', false],
    ['r7', 'Lisa Thompson', 'US Bank', '000333344445', false],
    ['r8', 'David Rodriguez', 'PNC', '000777788882', false],
  ].map(([id, name, bank, accountNumber, recent]) => {
    const first = String(name).split(' ')[0]!.toLowerCase();
    return {
      id: String(id), name: String(name), bank: String(bank), accountNumber: String(accountNumber),
      routing: '021000021', accountType: 'Checking' as const, email: `${first}@example.com`,
      phone: '+1 (555) 010-' + String(accountNumber).slice(-4), address: '12 Market St, San Francisco, CA 94103',
      recent: Boolean(recent),
    };
  });

  let ref = 48201;
  const tx = (t: Omit<Transaction, 'id' | 'reference' | 'status'> & { status?: Transaction['status'] }): Transaction => ({
    status: 'completed', ...t, id: `t${ref}`, reference: `GRM${ref++}`,
  });

  const transactions: Transaction[] = [
    tx({ title: 'Sarah Miller', amountCents: 25000, method: 'Bank transfer', at: ago(0.2 * HOUR), category: 'Transfers', recipientId: 'r1', reason: 'Dinner split' }),
    tx({ title: 'Blue Bottle Coffee', amountCents: -850, method: 'Visa •••• 0366', at: ago(1.5 * HOUR), category: 'Eating out', icon: 'coffee' }),
    tx({ title: 'Apple', amountCents: -35900, method: 'Apple Pay', at: ago(3 * HOUR), category: 'Shopping', icon: 'apple' }),
    tx({ title: 'Uber', amountCents: -2340, method: 'Mastercard •••• 9903', at: ago(5 * HOUR), category: 'Transport', icon: 'car', status: 'pending' }),
    tx({ title: 'Salary', amountCents: 350000, method: 'Direct deposit', at: ago(1 * DAY + 2 * HOUR), category: 'Income', icon: 'bank' }),
    tx({ title: 'Netflix', amountCents: -1599, method: 'Visa •••• 0366', at: ago(1 * DAY + 4 * HOUR), category: 'Entertainment', icon: 'play' }),
    tx({ title: 'Michael Chen', amountCents: -12000, method: 'Bank transfer', at: ago(1 * DAY + 6 * HOUR), category: 'Transfers', icon: 'send', reason: 'Concert tickets' }),
    tx({ title: 'Whole Foods', amountCents: -8740, method: 'Visa •••• 0366', at: ago(2 * DAY + 3 * HOUR), category: 'Groceries', icon: 'cart' }),
    tx({ title: 'Amazon', amountCents: -11900, method: 'Mastercard •••• 9903', at: ago(2 * DAY + 5 * HOUR), category: 'Shopping', icon: 'bag' }),
    tx({ title: 'Cashback', amountCents: 1250, method: 'Grmlin Bank', at: ago(2 * DAY + 8 * HOUR), category: 'Income', icon: 'gift' }),
    tx({ title: 'Shell', amountCents: -6420, method: 'Visa •••• 0366', at: ago(3 * DAY + 2 * HOUR), category: 'Transport', icon: 'car' }),
    tx({ title: 'Jessica Alma', amountCents: 4500, method: 'Bank transfer', at: ago(3 * DAY + 7 * HOUR), category: 'Transfers', recipientId: 'r5', reason: 'Movie tickets' }),
    tx({ title: 'Spotify', amountCents: -1199, method: 'Visa •••• 0366', at: ago(4 * DAY), category: 'Entertainment', icon: 'music' }),
    tx({ title: 'Google One', amountCents: -299, method: 'Google Pay', at: ago(5 * DAY), category: 'Bills', icon: 'globe' }),
    tx({ title: 'Trader Joe’s', amountCents: -5310, method: 'Mastercard •••• 9903', at: ago(6 * DAY), category: 'Groceries', icon: 'cart' }),
    tx({ title: 'Card refund', amountCents: 3200, method: 'Amazon', at: ago(8 * DAY), category: 'Income', icon: 'bag', status: 'failed' }),
  ];

  const directDebits: DirectDebit[] = [
    { id: 'd1', name: 'City Power & Light', amountCents: 12550, frequency: 'Monthly', next: ahead(6), account: '7890', active: true, icon: 'bulb', category: 'Utilities' },
    { id: 'd2', name: 'Water Authority', amountCents: 4200, frequency: 'Monthly', next: ahead(11), account: '7890', active: true, icon: 'drop', category: 'Utilities' },
    { id: 'd3', name: 'Gas Company', amountCents: 6800, frequency: 'Monthly', next: ahead(14), account: '7890', active: true, icon: 'flame', category: 'Utilities' },
    { id: 'd4', name: 'Fiber Internet', amountCents: 5999, frequency: 'Monthly', next: ahead(3), account: '7890', active: true, icon: 'wifi', category: 'Utilities' },
    { id: 'd5', name: 'Auto Insurance', amountCents: 11200, frequency: 'Monthly', next: ahead(19), account: '7890', active: true, icon: 'car', category: 'Insurance' },
    { id: 'd6', name: 'Health Insurance', amountCents: 28500, frequency: 'Monthly', next: ahead(9), account: '7890', active: true, icon: 'heart', category: 'Insurance' },
    { id: 'd7', name: 'Home Mortgage', amountCents: 185000, frequency: 'Monthly', next: ahead(1), account: '7890', active: true, icon: 'home', category: 'Loans' },
    { id: 'd8', name: 'Student Loan', amountCents: 32000, frequency: 'Monthly', next: ahead(16), account: '7890', active: true, icon: 'book', category: 'Loans' },
    { id: 'd9', name: 'Old Gym', amountCents: 4500, frequency: 'Monthly', next: ahead(0), account: '7890', active: false, icon: 'dumbbell', category: 'Health' },
    { id: 'd10', name: 'Previous Phone Plan', amountCents: 3500, frequency: 'Monthly', next: ahead(0), account: '7890', active: false, icon: 'phone', category: 'Utilities' },
  ];

  const recurring: Recurring[] = [
    { id: 's1', name: 'Netflix', amountCents: 1599, frequency: 'Monthly', next: ahead(12), account: '0366', active: true, icon: 'play', category: 'Entertainment' },
    { id: 's2', name: 'Spotify Premium', amountCents: 1199, frequency: 'Monthly', next: ahead(4), account: '0366', active: true, icon: 'music', category: 'Entertainment' },
    { id: 's3', name: 'Disney+', amountCents: 799, frequency: 'Monthly', next: ahead(0), account: '0366', active: false, icon: 'play', category: 'Entertainment' },
    { id: 's4', name: 'Creative Cloud', amountCents: 5299, frequency: 'Monthly', next: ahead(8), account: '9903', active: true, icon: 'pen', category: 'Software' },
    { id: 's5', name: 'Microsoft 365', amountCents: 999, frequency: 'Monthly', next: ahead(21), account: '9903', active: true, icon: 'file', category: 'Software' },
    { id: 's6', name: 'iCloud+', amountCents: 299, frequency: 'Monthly', next: ahead(2), account: '0366', active: true, icon: 'cloud', category: 'Storage' },
    { id: 's7', name: 'Dropbox Plus', amountCents: 1199, frequency: 'Monthly', next: ahead(17), account: '9903', active: true, icon: 'cloud', category: 'Storage' },
    { id: 's8', name: 'Fitness app', amountCents: 1999, frequency: 'Monthly', next: ahead(0), account: '0366', active: false, icon: 'dumbbell', category: 'Health' },
    { id: 's9', name: 'Amazon Prime', amountCents: 13900, frequency: 'Yearly', next: ahead(140), account: '9903', active: true, icon: 'bag', category: 'Shopping' },
  ];

  const scheduled: Scheduled[] = [
    { id: 'p1', name: 'Mom', amountCents: 50000, description: 'Monthly allowance', on: ahead(4), status: 'upcoming' },
    { id: 'p2', recipientId: 'r1', name: 'Sarah Miller', amountCents: 6500, description: 'Book club', on: ahead(9), status: 'upcoming' },
    { id: 'p3', name: 'Landlord', amountCents: 120000, description: 'Rent', on: ahead(12), status: 'upcoming' },
    { id: 'p4', name: 'City Power & Light', amountCents: 12550, description: 'Electricity', on: ago(3 * DAY), status: 'completed' },
    { id: 'p5', recipientId: 'r2', name: 'Mike Johnson', amountCents: 3000, description: 'Fantasy league', on: ago(6 * DAY), status: 'completed' },
    { id: 'p6', name: 'Car Insurance', amountCents: 12500, description: 'Premium', on: ago(2 * DAY), status: 'failed' },
  ];

  const requests: PaymentRequest[] = [
    { id: 'q1', recipientId: 'r1', name: 'Sarah Miller', amountCents: 4500, description: 'Dinner at Lucca', due: ahead(5), status: 'pending', direction: 'out' },
    { id: 'q2', recipientId: 'r4', name: 'Alex Chen', amountCents: 2000, description: 'Cab home', due: ahead(2), status: 'pending', direction: 'in' },
    { id: 'q3', recipientId: 'r7', name: 'Lisa Thompson', amountCents: 2500, description: 'Movie tickets', due: ago(4 * DAY), status: 'paid', direction: 'out' },
    { id: 'q4', recipientId: 'r6', name: 'Tom Wilson', amountCents: 7500, description: 'Birthday party', due: ago(10 * DAY), status: 'expired', direction: 'out' },
  ];

  const notifications: BankNotification[] = [
    { id: 'n1', type: 'transfers', title: 'Money in', message: 'Sarah Miller sent you $250.00', at: ago(0.2 * HOUR), read: false, icon: 'arrow-in' },
    { id: 'n2', type: 'security', title: 'New sign-in', message: 'Chrome on Mac signed in from London', at: ago(2 * HOUR), read: false, icon: 'shield' },
    { id: 'n3', type: 'transactions', title: 'Card payment', message: '$359.00 at Apple with Apple Pay', at: ago(3 * HOUR), read: false, icon: 'card' },
    { id: 'n4', type: 'payments', title: 'Payment request', message: 'Alex Chen asked you for $20.00', at: ago(6 * HOUR), read: true, icon: 'users' },
    { id: 'n5', type: 'account', title: 'Statement ready', message: 'Your statement for last month is ready', at: ago(1 * DAY), read: true, icon: 'file' },
    { id: 'n6', type: 'transactions', title: 'Salary arrived', message: '$3,500.00 from your employer', at: ago(1 * DAY + 2 * HOUR), read: true, icon: 'banknote' },
    { id: 'n7', type: 'security', title: 'Password changed', message: 'If this wasn’t you, contact us now', at: ago(3 * DAY), read: true, icon: 'lock' },
    { id: 'n8', type: 'payments', title: 'Subscription', message: 'Netflix $15.99 is due in 12 days', at: ago(4 * DAY), read: true, icon: 'calendar' },
    { id: 'n9', type: 'account', title: 'Spending alert', message: 'You’ve used 80% of your monthly limit', at: ago(5 * DAY), read: true, icon: 'alert' },
    { id: 'n10', type: 'transactions', title: 'Cashback earned', message: '$12.50 cashback on last week’s spending', at: ago(2 * DAY + 8 * HOUR), read: true, icon: 'gift' },
  ];

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const today = new Date(now);
  const statements: { year: number; items: Statement[] }[] = [];
  for (let i = 1; i <= 15; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const year = d.getFullYear();
    let group = statements.find((s) => s.year === year);
    if (!group) statements.push((group = { year, items: [] }));
    group.items.push({ month: monthNames[d.getMonth()]!, transactions: 18 + ((i * 7) % 17) });
  }

  return {
    account: {
      handle: '@ada',
      accountNumber: '0000 2847 1193',
      routing: '021000021',
      // The balance and its 30-day change.
      balanceCents: 1120160,
      changePct: 10.2,
    },
    cards,
    recipients,
    transactions,
    directDebits,
    recurring,
    scheduled,
    requests,
    notifications,
    statements,
    limits: {
      daily: { limitCents: 400000, usedCents: 200000 },
      monthly: { limitCents: 1000000, usedCents: 800000 },
    },
  };
}

export type BankData = ReturnType<typeof makeSample>;

// The balance over time, for the chart, in cents. Deterministic so the chart
// doesn't jump between launches.
export function balanceSeries(period: '1W' | '1M' | '3M' | '1Y', endCents: number) {
  const points = { '1W': 7, '1M': 30, '3M': 13, '1Y': 12 }[period];
  const swing = { '1W': 0.03, '1M': 0.09, '3M': 0.16, '1Y': 0.3 }[period];
  const out: number[] = [];
  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const wave = Math.sin(i * 1.7) * 0.25 + Math.sin(i * 0.6) * 0.35;
    out.push(Math.round(endCents * (1 - swing * (1 - t) + swing * 0.12 * wave * (1 - t))));
  }
  out[points - 1] = endCents;
  return out;
}

/** Spending per month, newest last, for the Payments chart. */
export function spendingByMonth(now = Date.now()) {
  const short = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const values = [280000, 420000, 310000, 570000, 390000, 320000, 300000];
  const d = new Date(now);
  return values.map((cents, i) => ({
    month: short[(d.getMonth() - (values.length - 1 - i) + 12) % 12]!,
    cents,
  }));
}

export const FAQ = [
  ['How do I send money?', 'Open a person from Recipients, or tap Send on Home. Enter the amount, pick a reason, check the details and confirm.'],
  ['How long do transfers take?', 'Transfers to other Grmlin accounts arrive instantly. Bank transfers usually arrive within one working day.'],
  ['What are my limits?', 'You can see and change your daily and monthly limits in Profile → Limits.'],
  ['How do I freeze a card?', 'Open Cards, pick the card and tap Freeze. Unfreeze it the same way any time.'],
  ['Is my money safe?', 'Your money is held with a regulated partner bank and protected up to the legal limit.'],
  ['What fees do you charge?', 'Sending money and paying by card are free. Some cash withdrawals abroad have a small fee.'],
  ['Can I cancel a transfer?', 'Scheduled transfers can be cancelled any time before they send. Instant transfers can’t be cancelled.'],
] as const;

export const LANGUAGES = [
  ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'],
  ['de', 'Deutsch'], ['it', 'Italiano'], ['ar', 'العربية'], ['tr', 'Türkçe'],
] as const;
