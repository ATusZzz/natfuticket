import EventSection from './EventSection.jsx';

export default function VenueSeatingMap({ maps }) {
  return (
    <EventSection id="event-seating-map" title="Sơ đồ">
      <div className="space-y-4">
        {maps.map((image) => (
          <img key={image.id} src={image.url} alt="Sơ đồ khu vực sự kiện" loading="lazy" className="max-h-[640px] w-full rounded-xl bg-[#F6F4EF] object-contain" />
        ))}
      </div>
    </EventSection>
  );
}
