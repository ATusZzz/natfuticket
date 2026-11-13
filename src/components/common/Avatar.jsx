import { useState } from 'react';
import UserIcon from './UserIcon.jsx';

export default function Avatar({ src, name = '', className = 'h-10 w-10' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F0EEE8] text-[#68727C] ${className}`}
    >
      {src && failedSrc !== src ? (
        <img
          src={src}
          alt={`Ảnh đại diện${name ? ` của ${name}` : ''}`}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <UserIcon className="h-3/5 w-3/5" />
      )}
    </span>
  );
}
