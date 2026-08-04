const DAY_ABBR = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH_ABBR = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];

function pad(n) {
  return String(n).padStart(2, '0');
}

export function dateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey() {
  return dateKey(new Date());
}

export function keyToDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function dayOfWeek(key) {
  return keyToDate(key).getDay();
}

export function formatHeaderDate(date = new Date()) {
  return `${DAY_ABBR[date.getDay()]}, ${MONTH_ABBR[date.getMonth()]} ${date.getDate()}`;
}

export function addDays(key, delta) {
  const d = keyToDate(key);
  d.setDate(d.getDate() + delta);
  return dateKey(d);
}

// Returns an array of date keys, oldest first, ending today (inclusive).
export function lastNDays(n, endKey = todayKey()) {
  const out = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    out.push(addDays(endKey, -i));
  }
  return out;
}

export function formatShortDate(key) {
  const d = keyToDate(key);
  return `${MONTH_ABBR[d.getMonth()]} ${d.getDate()}`;
}
