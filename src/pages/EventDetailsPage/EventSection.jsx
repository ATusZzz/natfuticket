export default function EventSection({ id, title, children }) {
  return (
    <section id={id} aria-labelledby={id + '-title'} className="overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-sm">
      <div className="border-b border-[#EAE6DE] px-5 py-4 sm:px-6">
        <h2 id={id + '-title'} className="text-lg font-bold text-[#20252B]">{title}</h2>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
