import { useEffect, useState } from 'react';
import { fetchEventResults } from '../services/eventResults.js';

export default function useHomeEvents(query) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchEventResults(query, 0, controller.signal, 4)
      .then(({ events }) => {
        if (!controller.signal.aborted) {
          setResult({ query, events, error: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ query, events: [], error: true });
        }
      });

    return () => controller.abort();
  }, [query]);

  const current = result?.query === query ? result : null;

  return {
    events: current?.events ?? [],
    loading: !current,
    error: current?.error ?? false,
  };
}
