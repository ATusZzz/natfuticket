import { useEffect, useState } from 'react';

export default function useBannerCarousel(length, interval = 3000) {
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(() => document.hidden);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (hidden || length < 2) return;
    const timer = setInterval(() => setIndex((previous) => (previous + 1) % length), interval);
    return () => clearInterval(timer);
  }, [index, length, interval, hidden]);

  return { index, select: setIndex };
}
