import EventHeroContent from './EventHeroContent.jsx';

export default function EventHero({ event, canPurchase }) {
  return (
    <section
      data-visual-tone="dark"
      className={'relative w-full overflow-hidden bg-[#070e1d] text-white border-b border-[#334155]/40'}
    >
      {'\n'}
      <div
        className={
          'absolute inset-0 z-0 bg-cover bg-center opacity-35 scale-105 transform hover:scale-100 transition-transform duration-1000'
        }
        role={event.image ? 'img' : undefined}
        aria-label={event.image ? `Hình ảnh sự kiện ${event.title}` : undefined}
        style={event.image ? { backgroundImage: `url('${event.image}')` } : undefined}
      >
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={'absolute inset-0 bg-gradient-to-t from-[#0c1322] via-[#0c1322]/85 to-transparent z-10'}
      ></div>
      {'\n'}
      <div className={'absolute inset-0 bg-[#0c1322]/35 z-10'}></div>
      {'\n'}
      <EventHeroContent event={event} canPurchase={canPurchase} />
      {'\n'}
    </section>
  );
}
