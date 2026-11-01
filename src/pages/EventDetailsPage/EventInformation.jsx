import EventIntroduction from './EventIntroduction.jsx';
import VenueSeatingMap from './VenueSeatingMap.jsx';
import EventSchedule from './EventSchedule.jsx';
import EventTicketInformation from './EventTicketInformation.jsx';
import EventOrganizer from './EventOrganizer.jsx';

export default function EventInformation({ event }) {
  return (
    <>
      <EventIntroduction introduction={event.introduction} artists={event.artists} rules={event.rules} />
      {event.seatingMap && <VenueSeatingMap map={event.seatingMap} />}
      <EventSchedule performances={event.performances} eventId={event.eventId} />
      <EventTicketInformation tickets={event.tickets} serviceFee={event.serviceFee} />
      <EventOrganizer organizer={event.organizer} />
    </>
  );
}
