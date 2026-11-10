export { formatEventDate } from './eventDates.js';

export function eventSearchUrl(values = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values))
    if (value && value !== 'all') params.set(key, String(value));
  return `/tim-kiem-su-kien${params.size ? '?' + params.toString() : ''}`;
}
