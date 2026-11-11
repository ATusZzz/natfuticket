import EventIntroduction from './EventIntroduction.jsx';
import VenueSeatingMap from './VenueSeatingMap.jsx';
import EventSchedule from './EventSchedule.jsx';
import EventOrganizer from './EventOrganizer.jsx';

export default function EventInformation({ event }) {
  const maps = event.images.filter((image) => image.type === 'SEAT_MAP');

  return (
    <>
      {event.description && <EventIntroduction description={event.description} />}
      {maps.length > 0 && <VenueSeatingMap maps={maps} />}
      <EventSchedule shows={event.shows} eventStatus={event.status} />
      <EventOrganizer organizer={event.organizer} />
    </>
  );
}
