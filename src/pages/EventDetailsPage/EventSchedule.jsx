import { useId, useState } from 'react';
import AppLink from '../../components/common/AppLink.jsx';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { formatEventDate } from '../../utils/eventSearch.js';
import EventSection from './EventSection.jsx';

function Performance({ performance, eventId }) {
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();
  return (
    <article className="overflow-hidden rounded-xl border border-[#334155] bg-[#0c1322]">
      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={contentId}
          className="flex flex-1 min-w-0 items-center gap-3 text-left text-white hover:text-primary"
        >
          <Icon
            className={`material-symbols-outlined text-[22px] shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`}
            aria-hidden="true"
          >
            chevron_right
          </Icon>
          <span className="min-w-0 space-y-1">
            <span className="block text-sm sm:text-base">
              {performance.startTime} – {performance.endTime},{' '}
              <time dateTime={performance.date}>{formatEventDate(performance.date)}</time>
            </span>
            <span className="block text-xs text-on-surface-variant">{performance.venue}</span>
          </span>
        </Button>
        <AppLink
          to={`/thanh-toan?event=${encodeURIComponent(eventId)}`}
          className="inline-flex justify-center items-center rounded-lg bg-secondary-container hover:bg-[#ea4a27] px-5 py-2.5 text-sm font-semibold text-white shrink-0"
        >
          Mua vé
        </AppLink>
      </div>
      <div id={contentId} hidden={!expanded} className="border-t border-[#334155] p-4 space-y-4">
        <p className="text-sm text-on-surface-variant">{performance.address}</p>
        <ol className="space-y-4" aria-label="Lịch trình đêm diễn">
          {performance.timeline.map((item) => (
            <li
              key={item.time}
              className="flex flex-col sm:flex-row gap-2 sm:gap-5 border-l-2 border-primary/50 pl-4"
            >
              <p className="text-sm font-semibold text-primary sm:w-28 shrink-0">{item.time}</p>
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-sm text-on-surface-variant">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

export default function EventSchedule({ performances, eventId }) {
  return (
    <EventSection id="event-schedule" title="Lịch diễn">
      <div className="space-y-3">
        {performances.map((performance) => (
          <Performance key={performance.id} performance={performance} eventId={eventId} />
        ))}
      </div>
    </EventSection>
  );
}
