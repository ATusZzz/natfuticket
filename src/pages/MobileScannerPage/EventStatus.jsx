import { bookingEvent } from '../../data/booking.js';

export default function EventStatus() {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#111827] p-3 shadow-md" aria-labelledby="mobile-demo-event-title">
      <span className="mb-2 inline-flex rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
        Giao diện demo
      </span>
      <h1 id="mobile-demo-event-title" className="line-clamp-2 font-mono text-xs font-bold uppercase tracking-tight text-white">
        {bookingEvent.title}
      </h1>
      <p className="mt-2 text-xs text-slate-400">{bookingEvent.venue} · {bookingEvent.date}</p>
    </section>
  );
}
