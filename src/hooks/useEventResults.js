import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categories } from '../data/categories.js';
import { fetchEventResults } from '../services/eventResults.js';
import { fetchProvinces, provinceCode } from '../services/provinces.js';
import { dateModes, eventDateRange, validDate } from '../utils/eventDates.js';

const emptyPage = { events: [], total: 0, hasMore: false, page: -1, loading: false, error: '' };

function known(value, values) {
  return values.includes(value) ? value : 'all';
}

export default function useEventResults() {
  const [params, setParams] = useSearchParams();
  const [provinces, setProvinces] = useState([]);
  const [provinceError, setProvinceError] = useState(false);
  const [provinceAttempt, setProvinceAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const requestRef = useRef(null);
  const price = params.get('price');
  const filters = {
    q: params.get('q') || '',
    category: known(
      params.get('category'),
      categories.map(({ id }) => id),
    ),
    city: provinceCode(params.get('city')),
    price: known(price === 'paid' ? 'fee' : price, ['all', 'free', 'fee']),
    date: known(params.get('date'), dateModes),
    from: validDate(params.get('from')),
    to: validDate(params.get('to')),
    upcoming: params.get('upcoming') === 'true',
    featured: ['true', 'false'].includes(params.get('featured')) ? params.get('featured') : '',
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchProvinces(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setProvinces(items);
      })
      .catch(() => {
        if (!controller.signal.aborted) setProvinceError(true);
      });
    return () => controller.abort();
  }, [provinceAttempt]);

  function retryProvinces() {
    setProvinceError(false);
    setProvinceAttempt((attempt) => attempt + 1);
  }

  const city = provinces.find(({ id }) => id === filters.city)?.label;
  const missingCity = filters.city !== 'all' && !city;
  const query = new URLSearchParams();
  const { from, to } = eventDateRange(filters);
  if (filters.q.trim()) query.set('q', filters.q.trim());
  if (city) query.set('city', city);
  if (filters.category !== 'all') query.set('category', filters.category);
  if (filters.price !== 'all') query.set('ticketType', filters.price);
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  if (filters.upcoming) query.set('upcoming', 'true');
  if (filters.featured) query.set('featured', filters.featured);
  const key = missingCity ? null : query.toString();
  const current = result?.key === key ? result : null;
  const shown = current ?? emptyPage;

  const loadPage = useCallback(
    async (page) => {
      if (key === null || requestRef.current) return;
      const controller = new AbortController();
      requestRef.current = controller;

      setResult((previous) => ({
        ...(page > 0 && previous?.key === key ? previous : emptyPage),
        key,
        loading: true,
        error: '',
      }));

      try {
        const data = await fetchEventResults(key, page, controller.signal);
        if (controller.signal.aborted) return;
        setResult((previous) => {
          const events = page === 0 ? data.events : [...previous.events, ...data.events];
          return {
            ...data,
            events: [...new Map(events.map((event) => [event.id, event])).values()],
            key,
            page,
            loading: false,
            error: '',
          };
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult((previous) => ({ ...previous, loading: false, error: error.message }));
        }
      } finally {
        if (requestRef.current === controller) requestRef.current = null;
      }
    },
    [key],
  );

  useEffect(() => {
    void loadPage(0);
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [loadPage]);

  function updateFilters(changes) {
    const next = new URLSearchParams(params);
    next.delete('upcoming');
    for (const [name, value] of Object.entries(changes)) {
      if (!value || value === 'all') next.delete(name);
      else next.set(name, value);
    }
    if ('date' in changes && changes.date !== 'custom') {
      next.delete('from');
      next.delete('to');
    }
    setParams(next);
  }

  return {
    filters,
    provinces,
    provinceError,
    retryProvinces,
    events: shown.events,
    total: shown.total,
    hasMore: shown.hasMore,
    loading: missingCity ? !provinceError && provinces.length === 0 : !current || shown.loading,
    error: missingCity
      ? provinceError
        ? 'Không tải được danh sách tỉnh thành.'
        : provinces.length
          ? 'Khu vực không hợp lệ.'
          : ''
      : shown.error,
    updateFilters,
    clearFilters: () => setParams({}),
    loadMore: () => {
      if (shown.hasMore) void loadPage(shown.page + 1);
    },
    retrySearch: () => {
      if (missingCity) retryProvinces();
      else void loadPage(shown.page + 1);
    },
  };
}
