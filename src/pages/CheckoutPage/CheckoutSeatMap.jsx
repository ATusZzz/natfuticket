import { useId, useState } from 'react';

export default function CheckoutSeatMap({ image, tickets, activeTicketId, onSelect, disabled }) {
  const interactive = tickets.length > 0;
  const id = useId().replaceAll(':', '');
  const outsideMask = `checkout-map-outside-${id}`;
  const glowFilter = `checkout-map-glow-${id}`;
  const [hoveredId, setHoveredId] = useState(null);
  const [hovering, setHovering] = useState(false);
  const [focusedId, setFocusedId] = useState(null);
  const regions = tickets.flatMap(({ ticket, zones, available }) => zones.map((zone, index) => ({
    ticket, zone, index, available, zoneCount: zones.length,
    key: String(zone.id),
    points: zone.shape.points.map(({ x, y }) => `${x},${y}`).join(' '),
  })));
  const hovered = regions.find((region) => region.key === hoveredId && region.available && !disabled);
  const showHover = hovering && Boolean(hovered);

  function updateHover(event) {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const key = event.target.closest?.('[data-checkout-zone]')?.getAttribute('data-checkout-zone');
    if (key) setHoveredId(key);
    setHovering(Boolean(key));
  }

  return (
    <section className="checkout-seat-map min-w-0 space-y-3" aria-labelledby="checkout-seat-map-heading">
      <h2 id="checkout-seat-map-heading" className="text-lg font-bold">Sơ đồ chỗ ngồi</h2>
      <div className="overflow-hidden rounded-xl border border-[#E2DED5] bg-[#F6F4EF]">
        <div className="relative mx-auto w-fit max-w-full" onPointerOver={updateHover} onPointerLeave={() => setHovering(false)}>
          <img src={image.url} alt="Sơ đồ chỗ ngồi" className="block max-h-[680px] max-w-full" />
          {interactive && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-label="Khu vực vé">
              <defs>
                <mask id={outsideMask} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
                  <rect x="0" y="0" width="100" height="100" fill="white" />
                  {hovered && <polygon points={hovered.points} fill="black" />}
                </mask>
                <filter id={glowFilter} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
                  <feGaussianBlur stdDeviation="1" />
                </filter>
              </defs>
              <g aria-hidden="true" mask={showHover ? `url(#${outsideMask})` : undefined}>
                {regions.map(({ ticket, zone, key, points, available }) => {
                  const enabled = available && !disabled;
                  const active = enabled && (activeTicketId === ticket.id || focusedId === key);
                  return <polygon key={zone.id} data-checkout-visual={key} points={points} fill={enabled ? ticket.colorCode || '#A93624' : '#68727C'}
                    fillOpacity={enabled ? (active ? '0.74' : '0') : '0.42'} />;
                })}
              </g>
              <g aria-hidden="true" className="checkout-map-hover" style={{ opacity: showHover ? 1 : 0 }}>
                <rect x="0" y="0" width="100" height="100" fill="#000" fillOpacity="0.2" mask={`url(#${outsideMask})`} />
                {hovered && (
                  <g mask={`url(#${outsideMask})`}>
                    <polygon points={hovered.points} fill="none" stroke={hovered.ticket.colorCode || '#A93624'} strokeWidth="12" strokeOpacity="0.8" vectorEffect="non-scaling-stroke" filter={`url(#${glowFilter})`} />
                    <polygon points={hovered.points} fill="none" stroke="white" strokeWidth="10" vectorEffect="non-scaling-stroke" filter={`url(#${glowFilter})`} />
                  </g>
                )}
              </g>
              {regions.map(({ ticket, zone, index, zoneCount, key, points, available }) => {
                const enabled = available && !disabled;
                return (
                  <polygon
                    key={zone.id}
                    points={points}
                    fill="transparent"
                    pointerEvents="all"
                    data-checkout-zone={enabled ? key : undefined}
                    className={enabled ? 'checkout-seat-zone cursor-pointer' : 'checkout-seat-zone cursor-not-allowed'}
                    role="button"
                    tabIndex={enabled ? 0 : -1}
                    aria-label={`${ticket.name}${zoneCount > 1 ? ` – Khu ${index + 1}` : ''}`}
                    aria-disabled={!enabled}
                    aria-pressed={enabled && activeTicketId === ticket.id}
                    onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) setFocusedId(key); }}
                    onBlur={() => setFocusedId(null)}
                    onClick={enabled ? () => onSelect(ticket.id) : undefined}
                    onKeyDown={enabled ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelect(ticket.id);
                      }
                    } : undefined}
                  />
                );
              })}
            </svg>
          )}
        </div>
      </div>
      {interactive && (
        <ul className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Chú thích khu vực">
          {tickets.map(({ ticket, available, status }) => (
            <li key={ticket.id} className="flex items-center gap-2 text-xs font-semibold text-[#414A52]">
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: available ? ticket.colorCode || '#A93624' : '#68727C' }} />
              {ticket.name}{!available && ` · ${status}`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
