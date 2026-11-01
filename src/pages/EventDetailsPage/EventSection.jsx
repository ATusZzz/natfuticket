export default function EventSection({ id, title, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="overflow-hidden rounded-2xl border border-[#334155] bg-[#141b2b] shadow-xl"
    >
      <div className="border-b border-[#334155]/60 bg-[#0f172a]/60 px-5 py-4 sm:px-6">
        <h2 id={`${id}-title`} className="text-base sm:text-lg font-bold text-primary">
          {title}
        </h2>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
