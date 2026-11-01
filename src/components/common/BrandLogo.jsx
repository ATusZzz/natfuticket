import AppLink from './AppLink.jsx';

export default function BrandLogo({
  className = 'font-headline-sm text-xl text-primary font-extrabold tracking-tight',
  linkClassName = '',
}) {
  return (
    <AppLink
      to="/"
      data-path="kham-pha"
      aria-label="NATFU Ticket — Trang chủ"
      className={`inline-flex items-center shrink-0 ${linkClassName}`}
    >
      <span className={`whitespace-nowrap ${className}`}>NATFU Ticket</span>
    </AppLink>
  );
}
