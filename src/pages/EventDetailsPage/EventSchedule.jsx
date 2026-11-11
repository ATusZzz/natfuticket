import Icon from '../../components/common/Icon.jsx';
import { formatShowTime } from '../../utils/eventDetails.js';
import EventSection from './EventSection.jsx';
import EventTicketInformation from './EventTicketInformation.jsx';

export default function EventSchedule({ shows, eventStatus }) {
  return (
    <EventSection id="event-schedule" title="Lịch diễn và loại vé">
      {shows.length === 0 ? (
        <p className="text-sm text-[#68727C]">Lịch diễn chưa được công bố.</p>
      ) : (
        <div className="space-y-4">
          {shows.map((show, index) => {
            const ended = eventStatus === 'COMPLETED' || show.status === 'COMPLETED' || new Date(show.endTime).getTime() <= Date.now();
            const { venue } = show;
            const coordinates = Number.isFinite(venue.latitude) && Number.isFinite(venue.longitude);
            const mapQuery = coordinates ? venue.latitude + ',' + venue.longitude : venue.address + ', ' + venue.city;
            return (
              <details key={show.id} open={index === 0} className="group overflow-hidden rounded-2xl border border-[#E2DED5]" data-show-id={show.id}>
                <summary className="cursor-pointer bg-[#F6F4EF] p-4 text-sm text-[#20252B] marker:text-[#C94932]">
                  <span className="font-bold">{show.name}</span>
                  {ended && <span className="ml-2 text-xs font-medium text-[#68727C]">Đã kết thúc</span>}
                  <span className="mt-2 block pl-4 text-[#68727C]">
                    <time dateTime={show.startTime}>{formatShowTime(show.startTime)}</time>
                    {' – '}
                    <time dateTime={show.endTime}>{formatShowTime(show.endTime)}</time>
                  </span>
                  <span className="mt-1 block pl-4 text-[#414A52]">{venue.name} · {venue.city}</span>
                </summary>
                <div className="space-y-5 border-t border-[#E2DED5] p-4 sm:p-5">
                  <div className="space-y-2 text-sm">
                    <p className="flex items-start gap-2 text-[#414A52]"><Icon className="material-symbols-outlined shrink-0 text-lg text-[#C94932]" aria-hidden="true">location_on</Icon>{venue.address}</p>
                    <a href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQuery)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#A93624] hover:underline">
                      Xem đường đi <Icon className="material-symbols-outlined text-base" aria-hidden="true">open_in_new</Icon>
                    </a>
                  </div>
                  <EventTicketInformation tickets={show.ticketTypes} show={show} eventStatus={eventStatus} />
                </div>
              </details>
            );
          })}
        </div>
      )}
    </EventSection>
  );
}
