import Button from '../../components/common/Button.jsx';
import HeroEventDetails from './HeroEventDetails.jsx';

export default function HeroContent({ event, banners, activeIndex, onSelect }) {
  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 w-full py-space-xl">
      <HeroEventDetails key={event.id} event={event} />
      <div className="flex items-center justify-center gap-2 pt-space-xl" aria-label="Chọn banner">
        {banners.map((banner, index) => (
          <Button
            key={banner.id}
            type="button"
            aria-label={`Chuyển đến banner ${index + 1}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            onClick={() => onSelect(index)}
            className={
              index === activeIndex
                ? 'w-8 h-2 rounded-full bg-[#FF5E3A] transition-all shadow-sm shadow-[#FF5E3A]/50'
                : 'w-2 h-2 rounded-full bg-[#334155] hover:bg-white transition-all'
            }
          />
        ))}
      </div>
    </div>
  );
}
