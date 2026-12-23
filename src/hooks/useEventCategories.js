import { useEffect, useState } from 'react';
import { fetchCategories } from '../services/categories.js';

const all = { id: 'all', label: 'Tất cả' };

export default function useEventCategories() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const options = data
          .filter((item) => item?.slug && item.slug !== 'all' && item.name)
          .map(({ slug, name }) => ({ id: slug, label: name }));
        setItems([all, ...options]);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setError(false);
    setAttempt((value) => value + 1);
  }

  return { categories: items ?? [all], loading: !items && !error, error, retry };
}
