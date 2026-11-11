import { useEffect, useState } from 'react';
import { fetchEventResults } from '../services/eventResults.js';

export default function useHomeEvents(query) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchEventResults(query, 0, controller.signal, 4)
      .then(({ events }) => {
        if (!controller.signal.aborted) {
          setResult({ query, attempt, events, error: '' });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ query, attempt, events: [], error: error.message });
        }
      });

    return () => controller.abort();
  }, [query, attempt]);

  const current = result?.query === query && result?.attempt === attempt ? result : null;

  return {
    events: current?.events ?? [],
    loading: !current,
    error: current?.error ?? '',
    retry: () => setAttempt((value) => value + 1),
  };
}
