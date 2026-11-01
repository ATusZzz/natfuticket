export default function HeroBackdrop({ banners, activeIndex }) {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {banners.map((banner, index) => (
        <div
          key={banner.id}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 motion-reduce:transition-none"
          style={{ backgroundImage: `url('${banner.image}')`, opacity: index === activeIndex ? 0.6 : 0 }}
        />
      ))}
      <div data-visual-tone="dark" className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/80 to-[#070E1D]/50" />
      <div data-visual-tone="dark" className="absolute inset-0 bg-[#0B0F19]/35" />
    </div>
  );
}
