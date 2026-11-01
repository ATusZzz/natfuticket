export function normalizeSearch(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function eventSearchUrl(values = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values))
    if (value && value !== 'all') params.set(key, String(value));
  return `/tim-kiem-su-kien${params.size ? '?' + params.toString() : ''}`;
}

export function formatEventDate(date) {
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(date + 'T12:00:00'),
  );
}

function isoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function filterEvents(events, filters, now = new Date()) {
  const terms = normalizeSearch(filters.q || '')
    .split(/\s+/)
    .filter(Boolean);
  const today = isoDate(now);
  const rangeEnd = new Date(now);
  if (filters.date === 'week') rangeEnd.setDate(now.getDate() + 7);
  if (filters.date === 'month') rangeEnd.setDate(now.getDate() + 30);
  const matches = events.filter((event) => {
    const haystack = normalizeSearch(`${event.title} ${event.venue}`);
    if (!terms.every((term) => haystack.includes(term))) return false;
    if (filters.category !== 'all' && !event.categories.includes(filters.category)) return false;
    if (filters.city !== 'all' && event.city !== filters.city) return false;
    if (filters.price === 'free' && event.price !== 0) return false;
    if (filters.price === 'under-500k' && event.price >= 500000) return false;
    if (filters.price === '500k-1m' && (event.price < 500000 || event.price > 1000000)) return false;
    if (filters.price === 'over-1m' && event.price <= 1000000) return false;
    if (['week', 'month'].includes(filters.date) && (event.date < today || event.date > isoDate(rangeEnd)))
      return false;
    if (
      filters.date === 'custom' &&
      ((filters.from && event.date < filters.from) || (filters.to && event.date > filters.to))
    )
      return false;
    return true;
  });
  return matches.sort((left, right) =>
    filters.sort === 'price-asc'
      ? left.price - right.price
      : filters.sort === 'price-desc'
        ? right.price - left.price
        : left.date.localeCompare(right.date),
  );
}
