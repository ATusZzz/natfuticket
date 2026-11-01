import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import events from '../data/events.json';
import { categories, cities } from '../data/categories.js';
import { filterEvents } from '../utils/eventSearch.js';

function known(value, values, fallback = 'all') {
  return values.includes(value) ? value : fallback;
}

export default function useEventResults() {
  const [params, setParams] = useSearchParams();
  const [pagination, setPagination] = useState({ key: '', count: 8 });
  const filters = {
    q: params.get('q') || '',
    category: known(
      params.get('category'),
      categories.map((category) => category.id),
    ),
    city: known(
      params.get('city'),
      cities.map((city) => city.id),
    ),
    price: known(params.get('price'), ['all', 'free', 'under-500k', '500k-1m', 'over-1m']),
    date: known(params.get('date'), ['all', 'week', 'month', 'custom']),
    from: /^\d{4}-\d{2}-\d{2}$/.test(params.get('from') || '') ? params.get('from') : '',
    to: /^\d{4}-\d{2}-\d{2}$/.test(params.get('to') || '') ? params.get('to') : '',
    sort: known(params.get('sort'), ['date-asc', 'price-asc', 'price-desc'], 'date-asc'),
  };
  const results = filterEvents(events, filters);
  const key = params.toString();
  const limit = pagination.key === key ? pagination.count : 8;
  function updateFilters(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (!value || value === 'all' || (key === 'sort' && value === 'date-asc')) next.delete(key);
      else next.set(key, value);
    });
    if (changes.date && changes.date !== 'custom') {
      next.delete('from');
      next.delete('to');
    }
    setPagination({ key: next.toString(), count: 8 });
    setParams(next);
  }
  return {
    filters,
    total: results.length,
    events: results.slice(0, limit),
    hasMore: limit < results.length,
    updateFilters,
    clearFilters: () => {
      setPagination({ key: '', count: 8 });
      setParams({});
    },
    loadMore: () => setPagination({ key, count: limit + 8 }),
  };
}
