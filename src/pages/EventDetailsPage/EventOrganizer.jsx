import { useState } from 'react';
import Icon from '../../components/common/Icon.jsx';
import EventSection from './EventSection.jsx';

export default function EventOrganizer({ organizer }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <EventSection id="event-organizer" title="Ban tổ chức">
      <div className="flex flex-col sm:flex-row items-start gap-5">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#0c1322] border border-[#334155] shrink-0 flex items-center justify-center">
          {organizer.logo && !imageFailed ? (
            <img
              src={organizer.logo}
              alt={`Logo ${organizer.name}`}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <Icon className="material-symbols-outlined text-[40px] text-primary" aria-hidden="true">
              apartment
            </Icon>
          )}
        </div>
        <div className="min-w-0 space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-white">{organizer.name}</h3>
          <p className="text-sm leading-6 text-on-surface-variant">{organizer.description}</p>
        </div>
      </div>
    </EventSection>
  );
}
