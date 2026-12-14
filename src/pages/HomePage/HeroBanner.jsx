import { useEffect, useState } from 'react';
import { getJson } from '../../services/api.js';
import useBannerCarousel from '../../hooks/useBannerCarousel.js';
import './HeroBanner.css';

export default function HeroBanner() {
  const [managed, setManaged] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    getJson('/api/banners?source=events', { credentials: 'omit', signal: controller.signal })
      .then((items) => {
        if (!controller.signal.aborted && Array.isArray(items))
          setManaged(items.filter((item) => item.id && item.title && item.imageUrl && item.targetUrl));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const carousel = useBannerCarousel(managed.length);
  const index = Math.min(carousel.index, managed.length - 1);
  if (!managed.length) return null;
  const active = managed[index];
  return (
    <section className="home-hero" aria-roledescription="carousel" aria-label="Banner sự kiện">
      <div className="home-hero__images">
        {managed.map((item, i) => (
          <img key={item.id} src={item.imageUrl} alt={item.title}
            className="home-hero__image" aria-hidden={i !== index}
            style={{ opacity: i === index ? 1 : 0 }}
            loading={i === 0 ? 'eager' : 'lazy'} />
        ))}
      </div>
      <div className="home-hero__toolbar">
        <h1 className="sr-only">{active.title}</h1>
        <div className="home-hero__controls">
          {managed.length > 1 && (
            <div className="home-hero__pagination" aria-label="Chọn banner">
              {managed.map((item, i) => (
                <button key={item.id} type="button"
                  aria-label={`Chuyển đến banner ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => carousel.select(i)} className="home-hero__dot" />
              ))}
            </div>
          )}
          <a href={active.targetUrl} className="home-hero__link">Xem chi tiết <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
  );
}
