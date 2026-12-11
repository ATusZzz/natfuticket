import { useEffect, useRef, useState } from 'react';
import { ticketPalette } from '../../data/eventCreation.js';
import Icon from '../../components/common/Icon.jsx';

const button = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-[#414A52] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A93624] disabled:cursor-not-allowed disabled:opacity-40';
const toolIcon = 'shrink-0 text-[18px]';
const pointsText = (points) => points.map(({ x, y }) => `${x},${y}`).join(' ');
const rectangle = (a, b) => [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
const validPolygon = (points) => points.length >= 3 && Math.abs(points.reduce((sum, point, index) => {
  const next = points[(index + 1) % points.length];
  return sum + point.x * next.y - next.x * point.y;
}, 0)) > 0.0001;

export default function ZoneMapEditor({ image, show, onSave, onPendingChange }) {
  const svg = useRef(null);
  const [selected, setSelected] = useState(show.tickets[0]?.id);
  const [mode, setMode] = useState('polygon');
  const [points, setPoints] = useState([]);
  const [drag, setDrag] = useState(null);
  const zones = Object.fromEntries(show.tickets.map((ticket) => [ticket.id, ticket.zones || []]));
  const selectedTicket = show.tickets.find((ticket) => ticket.id === selected);
  const color = selectedTicket?.colorCode || ticketPalette[0];
  const limitReached = (zones[selected] || []).length >= 100;
  const pending = points.length > 0 || Boolean(drag);

  useEffect(() => { onPendingChange(pending); }, [onPendingChange, pending]);
  useEffect(() => () => onPendingChange(false), [onPendingChange]);

  function position(event) {
    const box = svg.current.getBoundingClientRect();
    return {
      x: Math.round(Math.max(0, Math.min(100, (event.clientX - box.left) / box.width * 100)) * 100) / 100,
      y: Math.round(Math.max(0, Math.min(100, (event.clientY - box.top) / box.height * 100)) * 100) / 100,
    };
  }
  function addZone(nextPoints) {
    if (!selected || limitReached || !validPolygon(nextPoints)) return;
    onSave({ ...zones, [selected]: [...(zones[selected] || []), { points: nextPoints }] });
  }
  function pointerDown(event) {
    if (!selected || limitReached || event.button !== 0) return;
    event.preventDefault();
    const point = position(event);
    if (mode === 'polygon') setPoints((old) => old.length < 100 ? [...old, point] : old);
    else {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDrag({ start: point, end: point });
    }
  }
  function pointerUp(event) {
    if (!drag) return;
    addZone(rectangle(drag.start, position(event)));
    setDrag(null);
  }
  const activePoints = drag ? rectangle(drag.start, drag.end) : points;

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E7E2D8] bg-[#F6F4EF] p-1" role="group" aria-label="Công cụ vẽ">
          <button type="button" aria-pressed={mode === 'polygon'} disabled={pending} className={`${button} ${mode === 'polygon' ? 'border-[#E7C2B7] bg-white text-[#A93624] shadow-sm' : ''}`} onClick={() => setMode('polygon')}><Icon aria-hidden="true" className={toolIcon}>pentagon</Icon>Đa giác</button>
          <button type="button" aria-pressed={mode === 'rect'} disabled={pending} className={`${button} ${mode === 'rect' ? 'border-[#E7C2B7] bg-white text-[#A93624] shadow-sm' : ''}`} onClick={() => setMode('rect')}><Icon aria-hidden="true" className={toolIcon}>rectangle</Icon>Hình chữ nhật</button>
          {mode === 'polygon' && <><button type="button" className={button} disabled={!points.length} onClick={() => setPoints((old) => old.slice(0, -1))}><Icon aria-hidden="true" className={toolIcon}>undo</Icon>Hoàn tác</button><button type="button" className={button} disabled={!validPolygon(points)} onClick={() => { addZone(points); setPoints([]); }}><Icon aria-hidden="true" className={toolIcon}>check</Icon>Đóng hình</button></>}
          <button type="button" className={button} disabled={!pending} aria-label="Hủy hình đang vẽ" onClick={() => { setPoints([]); setDrag(null); }}><Icon aria-hidden="true" className={toolIcon}>close</Icon>Hủy</button>
        </div>
        {limitReached && <p role="status" className="text-xs leading-5 text-[#68727C]">Đã đạt giới hạn 100 vùng cho loại vé này.</p>}
        <div className="overflow-hidden rounded-xl border border-[#E7E2D8] bg-[#F6F4EF]">
          <div className="relative mx-auto w-fit max-w-full leading-[0]">
            <img src={image.url} alt="Sơ đồ sự kiện" draggable="false" className="block max-h-[70vh] max-w-full select-none" />
            <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Vùng vẽ sơ đồ" className="absolute inset-0 h-full w-full cursor-crosshair touch-none" onPointerDown={pointerDown} onPointerMove={(event) => { if (drag) setDrag({ ...drag, end: position(event) }); }} onPointerUp={pointerUp} onPointerCancel={() => setDrag(null)}>
              {show.tickets.flatMap((ticket) => (zones[ticket.id] || []).map((zone, index) => <polygon key={`${ticket.id}-${index}`} points={pointsText(zone.points)} fill={ticket.colorCode || ticketPalette[0]} fillOpacity="0.4" stroke={ticket.colorCode || ticketPalette[0]} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />))}
              {activePoints.length > 0 && <polyline points={pointsText(activePoints)} fill={drag ? color : 'none'} fillOpacity="0.35" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
              {!drag && points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="0.65" fill={color} />)}
            </svg>
          </div>
        </div>
      </div>
      <aside className="min-w-0 space-y-3" aria-label="Chọn loại vé để vẽ"><h3 className="text-sm font-bold">Loại vé</h3>
        {show.tickets.map((ticket, index) => <div key={ticket.id} className={`rounded-xl border p-3 ${selected === ticket.id ? 'border-[#C94932] bg-[#FFFBF8]' : 'border-[#E7E2D8]'}`}>
          <button type="button" onClick={() => setSelected(ticket.id)} disabled={pending && selected !== ticket.id} aria-pressed={selected === ticket.id} className="flex w-full items-center gap-2 text-left text-sm font-semibold disabled:opacity-40">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: ticket.colorCode || ticketPalette[0] }} />{ticket.name || `Loại vé ${index + 1}`}
          </button>
          {(zones[ticket.id] || []).map((zone, zoneIndex) => <div key={zoneIndex} className="mt-2 flex items-center justify-between gap-2 text-xs text-[#68727C]"><span>Vùng {zoneIndex + 1}</span><button type="button" disabled={pending} className="font-semibold text-[#A93624] disabled:opacity-40" aria-label={`Xóa vùng ${zoneIndex + 1} của ${ticket.name || `loại vé ${index + 1}`}`} onClick={() => onSave({ ...zones, [ticket.id]: zones[ticket.id].filter((_, i) => i !== zoneIndex) })}>Xóa</button></div>)}
        </div>)}
      </aside>
    </div>
  );
}
