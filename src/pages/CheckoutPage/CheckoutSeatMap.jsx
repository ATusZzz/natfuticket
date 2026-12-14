export default function CheckoutSeatMap({ image, tickets, activeTicketId, onSelect, disabled }) {
  const interactive = tickets.length > 0;
  return (
    <section className="checkout-seat-map min-w-0 space-y-3" aria-labelledby="checkout-seat-map-heading">
      <h2 id="checkout-seat-map-heading" className="text-lg font-bold">Sơ đồ chỗ ngồi</h2>
      <div className="overflow-hidden rounded-xl border border-[#E2DED5] bg-[#F6F4EF]">
        <div className="relative mx-auto w-fit max-w-full">
          <img src={image.url} alt="Sơ đồ chỗ ngồi" className="block max-h-[680px] max-w-full" />
          {interactive && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-label="Khu vực vé">
              {tickets.flatMap(({ ticket, zones, available }) => zones.map((zone, index) => {
                const enabled = available && !disabled;
                const active = enabled && activeTicketId === ticket.id;
                const color = ticket.colorCode || '#A93624';
                const points = zone.shape.points.map(({ x, y }) => `${x},${y}`).join(' ');
                return (
                  <polygon
                    key={zone.id}
                    points={points}
                    fill={enabled ? color : '#68727C'}
                    fillOpacity={enabled ? '0' : '0.42'}
                    className={enabled ? 'checkout-seat-zone pointer-events-auto cursor-pointer' : 'pointer-events-auto cursor-not-allowed'}
                    role="button"
                    tabIndex={enabled ? 0 : -1}
                    aria-label={`${ticket.name}${zones.length > 1 ? ` – Khu ${index + 1}` : ''}`}
                    aria-disabled={!enabled}
                    aria-pressed={active}
                    onClick={enabled ? () => onSelect(ticket.id) : undefined}
                    onKeyDown={enabled ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelect(ticket.id);
                      }
                    } : undefined}
                  />
                );
              }))}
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
