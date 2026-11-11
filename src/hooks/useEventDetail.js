import { useEffect, useState } from 'react';
import { fetchEventDetail } from '../services/eventDetails.js';

export default function useEventDetail(slug) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();

    fetchEventDetail(slug, controller.signal)
      .then((event) => {
        if (!controller.signal.aborted) setResult({ slug, event, notFound: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ slug, event: null, notFound: error.status === 404 });
        }
      });

    return () => controller.abort();
  }, [slug]);

  const current = result?.slug === slug ? result : null;
  return {
    event: current?.event ?? null,
    loading: Boolean(slug) && !current,
    notFound: !slug || Boolean(current?.notFound),
  };
}
