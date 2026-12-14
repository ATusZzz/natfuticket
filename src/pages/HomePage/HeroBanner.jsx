import { useEffect, useState } from 'react';
import AppLink from '../../components/common/AppLink.jsx';
import { getJson } from '../../services/api.js';
import useBannerCarousel from '../../hooks/useBannerCarousel.js';
import './HeroBanner.css';

export default function HeroBanner() {
  const [managed, setManaged] = useState([]);
  const [ratios, setRatios] = useState({});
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
  const multiple = managed.length > 1;

  return (
    <section className="home-hero" aria-roledescription="carousel" aria-label="Banner sự kiện">
      <h1 className="sr-only" id="hero-title">
        {active.title}
      </h1>
      <div className="home-hero__backdrop" aria-hidden="true">
        {managed.map((item, i) => (
          <img
            key={item.id}
            src={item.imageUrl}
            alt=""
            loading={i === 0 ? 'eager' : 'lazy'}
            style={{ opacity: i === index ? 1 : 0 }}
          />
        ))}
      </div>
      <div className="home-hero__images">
        <div className="home-hero__frame" style={{ '--ratio': ratios[active.id] }}>
          <AppLink
            to={active.targetUrl}
            className="home-hero__link"
            aria-label="Xem chi tiết"
            aria-describedby="hero-title"
          >
            {managed.map((item, i) => (
              <img
                key={item.id}
                src={item.imageUrl}
                alt={item.title}
                aria-hidden={i !== index}
                className="home-hero__image"
                loading={i === 0 ? 'eager' : 'lazy'}
                onLoad={({ currentTarget: image }) => {
                  const ratio = image.naturalWidth / image.naturalHeight;
                  if (Number.isFinite(ratio) && ratio > 0) {
                    setRatios((previous) => ({ ...previous, [item.id]: ratio }));
                  }
                }}
                style={{ '--ratio': ratios[item.id], opacity: i === index ? 1 : 0 }}
              />
            ))}
          </AppLink>
          {multiple && (
            <div className="home-hero__pagination" role="group" aria-label="Chọn banner">
              {managed.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Chuyển đến banner ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => carousel.select(i)}
                  className="home-hero__dot"
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {multiple && (
        <>
          <button
            type="button"
            className="home-hero__arrow home-hero__arrow--prev"
            aria-label="Banner trước"
            onClick={() => carousel.select((index + managed.length - 1) % managed.length)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="home-hero__arrow home-hero__arrow--next"
            aria-label="Banner tiếp theo"
            onClick={() => carousel.select((index + 1) % managed.length)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </section>
  );
}
