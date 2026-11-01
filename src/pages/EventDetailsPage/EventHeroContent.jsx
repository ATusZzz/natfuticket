import EventHeroDetails from './EventHeroDetails.jsx';

export default function EventHeroContent({ event, canPurchase }) {
  return (
    <div className={'relative z-20 max-w-7xl mx-auto px-margin-sm lg:px-margin py-10 lg:py-16'}>
      {'\n'}
      <EventHeroDetails event={event} canPurchase={canPurchase} />
      {'\n'}
    </div>
  );
}
