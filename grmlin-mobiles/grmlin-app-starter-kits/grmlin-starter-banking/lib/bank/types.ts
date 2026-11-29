// The shapes of the banking data. All money is integer cents.

export type IconKey =
  | 'apple' | 'globe' | 'bag' | 'pin' | 'bank' | 'play' | 'car' | 'cart' | 'gift' | 'coffee'
  | 'bulb' | 'home' | 'shield' | 'heart' | 'wifi' | 'drop' | 'flame' | 'book' | 'music'
  | 'cloud' | 'pen' | 'dumbbell' | 'phone' | 'file' | 'card' | 'lock' | 'alert' | 'check'
  | 'send' | 'arrow-in' | 'users' | 'calendar' | 'banknote' | 'smartphone';

export type CardBrand = 'visa' | 'mastercard' | 'amex';
export type CardTone = 'green' | 'ink' | 'sky';

export type CardControls = {
  online: boolean;
  stripe: boolean;
  contactless: boolean;
  chip: boolean;
  wallet: boolean;
  atm: boolean;
};

export type BankCard = {
  id: string;
  brand: CardBrand;
  tone: CardTone;
  type: 'Debit' | 'Credit' | 'Virtual';
  holder: string;
  number: string; // digits only
  expiry: string; // MM/YY
  cvv: string;
  pin: string;
  billing: string;
  frozen: boolean;
  controls: CardControls;
};

export type Transaction = {
  id: string;
  title: string;
  amountCents: number; // + money in, - money out
  method: string;
  at: string; // ISO date
  category: string;
  icon?: IconKey;
  recipientId?: string;
  reason?: string;
  status: 'completed' | 'pending' | 'failed';
  reference: string;
};

export type Recipient = {
  id: string;
  name: string;
  bank: string;
  accountNumber: string;
  routing: string;
  accountType: 'Checking' | 'Savings';
  email: string;
  phone: string;
  address: string;
  recent: boolean;
};

export type DirectDebit = {
  id: string;
  name: string;
  amountCents: number;
  frequency: 'Monthly' | 'Quarterly' | 'Yearly';
  next: string; // ISO date
  account: string; // last 4
  active: boolean;
  icon: IconKey;
  category: string;
};

export type Recurring = DirectDebit; // card subscriptions: same shape, `account` is the card's last 4

export type Scheduled = {
  id: string;
  recipientId?: string;
  name: string;
  amountCents: number;
  description: string;
  on: string; // ISO date
  status: 'upcoming' | 'completed' | 'failed';
};

export type PaymentRequest = {
  id: string;
  name: string;
  recipientId?: string;
  amountCents: number;
  description: string;
  due: string; // ISO date
  status: 'pending' | 'paid' | 'expired';
  /** "in": they asked you; "out": you asked them. */
  direction: 'in' | 'out';
};

export type NotificationType = 'transactions' | 'security' | 'payments' | 'transfers' | 'account';

export type BankNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  at: string;
  read: boolean;
  icon: IconKey;
};

export type Statement = { month: string; transactions: number };
