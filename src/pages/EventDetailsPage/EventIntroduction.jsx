import { useId, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import EventSection from './EventSection.jsx';
import EventArtistCard from './EventArtistCard.jsx';

export default function EventIntroduction({ introduction, artists, rules }) {
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();
  return (
    <EventSection id="event-introduction" title="Giới thiệu">
      <p className="text-sm sm:text-base leading-7 text-on-surface">{introduction}</p>
      <div id={contentId} hidden={!expanded} className="mt-6 space-y-6">
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Dàn nghệ sĩ</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {artists.map((artist) => (
              <EventArtistCard key={artist.name} artist={artist} />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-[#334155] bg-[#0c1322] p-4 space-y-3">
          <h3 className="text-sm font-bold text-white">Quy định tham gia sự kiện</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm leading-6 text-on-surface-variant">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </div>
      <Button
        type="button"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={() => setExpanded((value) => !value)}
        className="flex items-center justify-center gap-1 mx-auto mt-5 text-sm text-primary hover:text-white transition-colors"
      >
        {expanded ? 'Thu gọn' : 'Xem thêm'}
        <Icon
          className={`material-symbols-outlined text-[20px] transition-transform ${expanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          expand_more
        </Icon>
      </Button>
    </EventSection>
  );
}
