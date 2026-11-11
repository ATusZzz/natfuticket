import EventSection from './EventSection.jsx';

export default function EventIntroduction({ description }) {
  return (
    <EventSection id="event-introduction" title="Giới thiệu">
      <img
        src={description.url}
        alt="Ảnh giới thiệu sự kiện"
        loading="lazy"
        className="block h-auto w-full"
      />
    </EventSection>
  );
}
