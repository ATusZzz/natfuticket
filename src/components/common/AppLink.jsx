import { Link } from 'react-router-dom';

export default function AppLink({ children, href, to, ...props }) {
  return to ? (
    <Link {...props} to={to}>
      {children}
    </Link>
  ) : (
    <a {...props} href={href}>
      {children}
    </a>
  );
}
