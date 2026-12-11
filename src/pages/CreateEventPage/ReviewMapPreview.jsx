import { useState } from 'react';
import { ticketPalette } from '../../data/eventCreation.js';

const hasZones = (show) => show.tickets.some((ticket) => Array.isArray(ticket.zones) && ticket.zones.length > 0);

export default function ReviewMapPreview({ image, shows }) {
  const [selectedShowId, setSelectedShowId] = useState(() => (shows.find(hasZones) || shows[0])?.id);
  const show = shows.find((item) => item.id === selectedShowId) || shows[0];
  const ticketsWithZones = (show?.tickets || []).filter((ticket) => Array.isArray(ticket.zones) && ticket.zones.length > 0);
  const anyZones = shows.some(hasZones);

  return (
    <div className="space-y-3" data-review-map>
      {anyZones && shows.length > 1 && (
        <label className="block text-sm font-semibold text-[#20252B]">
          Suất diễn
          <select className="creation-input mt-2" value={show?.id || ''} onChange={(event) => setSelectedShowId(event.target.value)}>
            {shows.map((item, index) => <option key={item.id} value={item.id}>{item.name || `Suất diễn ${index + 1}`}</option>)}
          </select>
        </label>
      )}
      <div className="overflow-hidden rounded-xl border border-[#E7E2D8] bg-[#FCFBF9]">
        <div className="relative mx-auto w-fit max-w-full leading-[0]">
          <img src={image.url} alt="Ảnh sơ đồ" className="block max-h-[520px] max-w-full" />
          {ticketsWithZones.length > 0 && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" data-review-map-overlay>
              {ticketsWithZones.flatMap((ticket) => ticket.zones.map((zone, index) => (
                <polygon key={`${ticket.id}-${index}`} points={(zone.points || []).map(({ x, y }) => `${x},${y}`).join(' ')}
                  fill={ticket.colorCode || ticketPalette[0]} fillOpacity="0.4"
                  stroke={ticket.colorCode || ticketPalette[0]} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              )))}
            </svg>
          )}
        </div>
      </div>
      {ticketsWithZones.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Chú thích khu vực">
          {ticketsWithZones.map((ticket) => (
            <li key={ticket.id} className="flex items-center gap-2 text-xs font-semibold text-[#414A52]">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: ticket.colorCode || ticketPalette[0] }} aria-hidden="true" />
              {ticket.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
