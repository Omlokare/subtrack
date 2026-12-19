export const categories = ['Entertainment', 'Fitness', 'Education', 'Productivity', 'Other'];
export const currencies = ['INR', 'USD', 'EUR'];
export const cycles = ['Monthly', 'Yearly'];

export function dateInput(value = new Date()) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateInput(date);
}

export function displayDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(new Date(dateInput(value)));
}

export function money(amount, currency) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
}

export function daysUntil(value) {
  const today = Date.parse(dateInput());
  return Math.round((Date.parse(dateInput(value)) - today) / 86400000);
}

export function monthlyAmount(subscription) {
  return subscription.billingCycle === 'Yearly' ? subscription.amount / 12 : subscription.amount;
}

export const sampleSubscriptions = [
  ['Netflix', 649, 'Entertainment', 'Monthly', 3],
  ['Spotify', 119, 'Entertainment', 'Monthly', 6],
  ['Notion', 750, 'Productivity', 'Monthly', 9],
  ['Cult.fit', 7999, 'Fitness', 'Yearly', 16],
  ['Coursera', 1999, 'Education', 'Monthly', 24]
].map(([name, amount, category, billingCycle, days]) => ({
  name, amount, category, billingCycle, currency: 'INR', status: 'Active', nextRenewalDate: dateOffset(days)
}));
