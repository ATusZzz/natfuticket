import { useCallback, useEffect, useState } from 'react';
import { getJson } from '../services/adminApi.js';

export default function useAdminResource(url) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ url: null, data: null, error: null, loading: false });
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setState({ url, data: null, error: null, loading: true });
    getJson(url, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ url, data, error: null, loading: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ url, data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [url, revision]);
  return {
    ...(state.url === url ? state : { data: null, error: null, loading: Boolean(url) }),
    reload,
    setData(data) {
      setState((current) => (current.url === url ? { ...current, data } : current));
    },
  };
}
