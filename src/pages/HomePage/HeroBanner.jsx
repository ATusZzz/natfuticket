import events from '../../data/events.json';
import useBannerCarousel from '../../hooks/useBannerCarousel.js';
import HeroBackdrop from './HeroBackdrop.jsx';
import HeroContent from './HeroContent.jsx';

const banners = events.filter((event) => event.headline);

export default function HeroBanner() {
  const carousel = useBannerCarousel(banners.length);
  return (
    <section
      data-visual-tone="dark"
      className="relative w-full -mt-16 bg-[#070E1D] overflow-hidden select-none border-b border-[#1E293B]"
      aria-roledescription="carousel"
      aria-label="Banner sự kiện"
    >
      <div className="relative w-full min-h-[580px] lg:min-h-[640px] flex items-center pt-16">
        <HeroBackdrop banners={banners} activeIndex={carousel.index} />
        <HeroContent
          event={banners[carousel.index]}
          banners={banners}
          activeIndex={carousel.index}
          onSelect={carousel.select}
        />
      </div>
    </section>
  );
}
