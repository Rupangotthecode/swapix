import { useEffect } from 'react';
import { mediaUrl } from '../api';

export default function Lightbox({ item, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!item) return null;

  return (
    <div className="lightbox" onClick={onClose}>
      <button className="lb-close" onClick={onClose} aria-label="Close">✕</button>
      <div className="lb-stage" onClick={(e) => e.stopPropagation()}>
        {item.type === 'video'
          ? <video src={mediaUrl(item.url)} controls autoPlay />
          : <img src={mediaUrl(item.url)} alt={item.caption || 'artwork'} />}
      </div>
      {item.caption && <p className="lb-caption">{item.caption}</p>}
    </div>
  );
}
