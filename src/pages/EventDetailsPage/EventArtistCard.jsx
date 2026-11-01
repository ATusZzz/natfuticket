import { useState } from 'react';
import Icon from '../../components/common/Icon.jsx';

export default function EventArtistCard({ artist }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className="overflow-hidden rounded-xl border border-[#334155] bg-[#0c1322]">
      {imageFailed ? (
        <div className="h-36 flex items-center justify-center bg-primary/10 text-primary" aria-hidden="true">
          <Icon className="material-symbols-outlined text-[40px]">person</Icon>
        </div>
      ) : (
        <img
          src={artist.image}
          alt={artist.name}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="w-full h-36 object-cover"
        />
      )}
      <div className="p-3 text-center space-y-1">
        <h4 className="text-sm font-bold text-white">{artist.name}</h4>
        <p className="text-xs text-primary">{artist.subtitle}</p>
      </div>
    </article>
  );
}
