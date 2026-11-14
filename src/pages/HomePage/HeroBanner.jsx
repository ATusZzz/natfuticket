import { useEffect, useState } from 'react';
import { getJson } from '../../services/api.js';
import events from '../../data/events.json';
import useBannerCarousel from '../../hooks/useBannerCarousel.js';
import HeroBackdrop from './HeroBackdrop.jsx';
import HeroContent from './HeroContent.jsx';

const banners = events.filter((event) => event.headline);

export default function HeroBanner() {
  const [managed, setManaged] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    getJson('/api/banners', { credentials: 'omit', signal: controller.signal })
      .then((items) => {
        if (!controller.signal.aborted && Array.isArray(items))
          setManaged(
            items.filter((item) => item.id && item.title && item.imageUrl && item.targetUrl),
          );
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const carousel = useBannerCarousel(managed.length || banners.length);
  const index = Math.min(carousel.index, (managed.length || banners.length) - 1);
  if (managed.length)
    return (
      <section
        aria-roledescription="carousel"
        aria-label="Banner sự kiện"
        className="relative w-full -mt-16 bg-[#070E1D] overflow-hidden select-none border-b border-[#1E293B]"
      >
        <div className="relative w-full min-h-[580px] lg:min-h-[640px] flex items-center pt-16">
          <HeroBackdrop
            banners={managed.map((item) => ({ id: item.id, image: item.imageUrl }))}
            activeIndex={index}
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 w-full py-space-xl text-center text-white">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
              {managed[index].title}
            </h1>
            <div className="pt-space-xl">
              <a
                href={managed[index].targetUrl}
                className="inline-flex px-space-xl py-3 rounded-lg bg-[#FF5E3A] text-white font-bold"
              >
                Xem chi tiết
              </a>
            </div>
            <div
              className="flex items-center justify-center gap-2 pt-space-xl"
              aria-label="Chọn banner"
            >
              {managed.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Chuyển đến banner ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => carousel.select(i)}
                  className={
                    i === index
                      ? 'w-8 h-2 rounded-full bg-[#FF5E3A]'
                      : 'w-2 h-2 rounded-full bg-[#334155]'
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  return (
    <section
      data-visual-tone="dark"
      className="relative w-full -mt-16 bg-[#070E1D] overflow-hidden select-none border-b border-[#1E293B]"
      aria-roledescription="carousel"
      aria-label="Banner sự kiện"
    >
      <div className="relative w-full min-h-[580px] lg:min-h-[640px] flex items-center pt-16">
        <HeroBackdrop banners={banners} activeIndex={index} />
        <HeroContent
          event={banners[index]}
          banners={banners}
          activeIndex={index}
          onSelect={carousel.select}
        />
      </div>
    </section>
  );
}
