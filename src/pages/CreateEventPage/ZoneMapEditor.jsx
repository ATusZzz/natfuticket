import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ticketPalette } from '../../data/eventCreation.js';
import Icon from '../../components/common/Icon.jsx';

const button = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-[#414A52] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A93624] disabled:cursor-not-allowed disabled:opacity-40';
const toolIcon = 'shrink-0 text-[18px]';
const pointsText = (points) => points.map(({ x, y }) => `${x},${y}`).join(' ');
const rectangle = (a, b) => [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
const validPolygon = (points) => points.length >= 3 && Math.abs(points.reduce((sum, point, index) => {
  const next = points[(index + 1) % points.length];
  return sum + point.x * next.y - next.x * point.y;
}, 0)) > 0.0001;

function ZoneOutline({ points, fill, closed = true, drawing = false }) {
  const coordinates = pointsText(points);
  const Shape = closed ? 'polygon' : 'polyline';
  return (
    <g pointerEvents="none" strokeLinejoin="round" strokeLinecap="round">
      <Shape points={coordinates} fill={fill} fillOpacity={drawing ? 0.35 : 0.4}
        stroke="white" strokeWidth={drawing ? 5 : 3} vectorEffect="non-scaling-stroke" />
      <path d={`M${coordinates}${closed ? 'Z' : ''}`} fill="none"
        stroke="black" strokeWidth={drawing ? 2 : 1} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

export default function ZoneMapEditor({ image, show, onSave, onPendingChange }) {
  const svg = useRef(null);
  const viewport = useRef(null);
  const panStart = useRef(null);
  const zoomRef = useRef(100);
  const zoomAnchor = useRef(null);
  const [zoom, setZoom] = useState(100);
  const [panning, setPanning] = useState(false);
  const [imageSize, setImageSize] = useState(null);
  const [available, setAvailable] = useState({ width: 0, height: 0 });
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
  useEffect(() => {
    const element = viewport.current;
    const measure = () => setAvailable({ width: element.clientWidth, height: window.innerHeight * 0.7 });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    measure();
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  useEffect(() => {
    const element = viewport.current;
    function handleWheel(event) {
      if (!event.ctrlKey || event.deltaY === 0) return;
      event.preventDefault();
      if (drag || !svg.current) return;
      const next = Math.max(100, Math.min(300, zoomRef.current + (event.deltaY < 0 ? 25 : -25)));
      if (next === zoomRef.current) return;
      const box = svg.current.getBoundingClientRect();
      if (!box.width || !box.height) return;
      zoomAnchor.current = {
        x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)),
        y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)),
        clientX: event.clientX,
        clientY: event.clientY,
      };
      zoomRef.current = next;
      setZoom(next);
    }
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, [drag]);
  useLayoutEffect(() => {
    zoomRef.current = zoom;
    const anchor = zoomAnchor.current;
    if (!anchor || !svg.current || !viewport.current) return;
    const box = svg.current.getBoundingClientRect();
    viewport.current.scrollLeft += box.left + anchor.x * box.width - anchor.clientX;
    viewport.current.scrollTop += box.top + anchor.y * box.height - anchor.clientY;
    zoomAnchor.current = null;
  }, [zoom]);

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
    if (panning) {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      panStart.current = { x: event.clientX, y: event.clientY, left: viewport.current.scrollLeft, top: viewport.current.scrollTop };
      return;
    }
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
    if (panStart.current) { panStart.current = null; return; }
    if (!drag) return;
    addZone(rectangle(drag.start, position(event)));
    setDrag(null);
  }
  const activePoints = drag ? rectangle(drag.start, drag.end) : points;
  const baseWidth = imageSize && available.width ? Math.min(imageSize.width, available.width, available.height * imageSize.width / imageSize.height) : 0;
  const baseHeight = baseWidth && imageSize ? baseWidth * imageSize.height / imageSize.width : 0;
  const scale = zoom / 100;

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
      <div className="min-w-0 space-y-3">
        <div className="flex items-center gap-1 rounded-xl border border-[#E7E2D8] bg-[#F6F4EF] p-1" style={{ flexWrap: 'nowrap', overflowX: 'auto', scrollbarWidth: 'thin' }} role="group" aria-label="Công cụ vẽ">
          <button type="button" aria-label="Đa giác" title="Đa giác" aria-pressed={mode === 'polygon'} disabled={pending} className={`${button} ${mode === 'polygon' ? 'border-[#E7C2B7] bg-white text-[#A93624] shadow-sm' : ''}`} onClick={() => setMode('polygon')}><Icon aria-hidden="true" className={toolIcon}>pentagon</Icon></button>
          <button type="button" aria-label="Hình chữ nhật" title="Hình chữ nhật" aria-pressed={mode === 'rect'} disabled={pending} className={`${button} ${mode === 'rect' ? 'border-[#E7C2B7] bg-white text-[#A93624] shadow-sm' : ''}`} onClick={() => setMode('rect')}><Icon aria-hidden="true" className={toolIcon}>rectangle</Icon></button>
          <span aria-hidden="true" style={{ width: 1, height: 24, flexShrink: 0, backgroundColor: '#D8D2C8' }} />
          <button type="button" aria-label="Hoàn tác" title="Hoàn tác" className={button} disabled={mode !== 'polygon' || !points.length} onClick={() => setPoints((old) => old.slice(0, -1))}><Icon aria-hidden="true" className={toolIcon}>undo</Icon></button><button type="button" aria-label="Đóng hình" title="Đóng hình" className={button} disabled={mode !== 'polygon' || !validPolygon(points)} onClick={() => { addZone(points); setPoints([]); }}><Icon aria-hidden="true" className={toolIcon} style={{ color: '#16804f' }}>check</Icon></button>
          <button type="button" className={button} disabled={!pending} aria-label="Hủy hình đang vẽ" title="Hủy hình đang vẽ" onClick={() => { setPoints([]); setDrag(null); }}><Icon aria-hidden="true" className={toolIcon} style={{ color: '#c43b30' }}>close</Icon></button>
          <span aria-hidden="true" style={{ width: 1, height: 24, flexShrink: 0, backgroundColor: '#D8D2C8' }} />
          <button type="button" className={`${button} ${panning ? 'border-[#E7C2B7] bg-white text-[#A93624] shadow-sm' : ''}`} aria-label="Di chuyển sơ đồ" title={panning ? 'Chuyển sang vẽ' : 'Di chuyển sơ đồ'} aria-pressed={panning} disabled={Boolean(drag)} onClick={() => setPanning((value) => !value)}><Icon aria-hidden="true" className={toolIcon}>{panning ? 'pan_tool' : 'mouse_pointer'}</Icon></button>
          <button type="button" className={button} aria-label="Thu nhỏ sơ đồ" title="Thu nhỏ sơ đồ" disabled={zoom <= 100 || Boolean(drag)} onClick={() => setZoom((value) => Math.max(100, value - 25))}>−</button>
          <button type="button" className={button} aria-label="Đặt lại mức thu phóng" title="Đặt lại mức thu phóng" disabled={zoom === 100 || Boolean(drag)} onClick={() => setZoom(100)}>{zoom}%</button>
          <button type="button" className={button} aria-label="Phóng to sơ đồ" title="Phóng to sơ đồ" disabled={zoom >= 300 || Boolean(drag)} onClick={() => setZoom((value) => Math.min(300, value + 25))}>+</button>
        </div>
        {limitReached && <p role="status" className="text-xs leading-5 text-[#68727C]">Đã đạt giới hạn 100 vùng cho loại vé này.</p>}
        <div ref={viewport} aria-label="Khung sơ đồ" tabIndex={0} className="rounded-xl border border-[#E7E2D8] bg-[#F6F4EF]" style={{ overflow: 'auto', maxHeight: '70vh' }}>
          <div style={{ width: baseWidth ? baseWidth * scale : '100%', height: baseHeight ? baseHeight * scale : 'auto', margin: 'auto', lineHeight: 0 }}>
          <div className="relative leading-[0]" style={{ width: baseWidth || '100%', height: baseHeight || 'auto', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <img src={image.url} alt="Sơ đồ sự kiện" draggable="false" onLoad={(event) => setImageSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} className="block select-none" style={{ width: baseWidth || '100%', height: baseHeight || 'auto' }} />
            <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Vùng vẽ sơ đồ" className="absolute inset-0 h-full w-full touch-none" style={{ cursor: panning ? 'grab' : 'crosshair' }} onPointerDown={pointerDown} onPointerMove={(event) => { if (panStart.current) { viewport.current.scrollLeft = panStart.current.left - (event.clientX - panStart.current.x); viewport.current.scrollTop = panStart.current.top - (event.clientY - panStart.current.y); } else if (drag) setDrag({ ...drag, end: position(event) }); }} onPointerUp={pointerUp} onPointerCancel={() => { panStart.current = null; setDrag(null); }}>
              {show.tickets.flatMap((ticket) => (zones[ticket.id] || []).map((zone, index) => (
                <ZoneOutline key={`${ticket.id}-${index}`} points={zone.points} fill={ticket.colorCode || ticketPalette[0]} />
              )))}
              {activePoints.length > 1 && (
                <ZoneOutline points={activePoints} fill={drag ? color : 'none'} closed={Boolean(drag)} drawing />
              )}
              {/* Cancel the non-square viewBox and zoom so handles stay circular and fixed in pixels. */}
              {!drag && baseWidth > 0 && points.map((point, index) => (
                <circle key={index} transform={`translate(${point.x} ${point.y}) scale(${100 / (baseWidth * scale)} ${100 / (baseHeight * scale)})`}
                  r={index === 0 ? 5 : 3.5} fill="white" stroke="black" strokeWidth="2" pointerEvents="none" />
              ))}
            </svg>
          </div>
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
