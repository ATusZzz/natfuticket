import { useState } from 'react';
import Icon from '../../components/common/Icon.jsx';
import EventSection from './EventSection.jsx';

export default function EventOrganizer({ organizer }) {
  const [failedUrl, setFailedUrl] = useState(null);
  return (
    <EventSection id="event-organizer" title="Ban tổ chức">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E2DED5] bg-[#F6F4EF]">
          {organizer.avatarUrl && organizer.avatarUrl !== failedUrl ? (
            <img src={organizer.avatarUrl} alt={'Ảnh đại diện ' + organizer.name} loading="lazy" onError={() => setFailedUrl(organizer.avatarUrl)} className="h-full w-full object-cover" />
          ) : (
            <Icon className="material-symbols-outlined text-3xl text-[#C94932]" aria-hidden="true">apartment</Icon>
          )}
        </div>
        <h3 className="text-base font-bold text-[#20252B]">{organizer.name}</h3>
      </div>
    </EventSection>
  );
}
