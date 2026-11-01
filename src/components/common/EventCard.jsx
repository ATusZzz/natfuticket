export default function EventCard({ as: Tag = 'div', children, ...props }) {
  return <Tag {...props}>{children}</Tag>;
}
