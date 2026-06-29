import { useEffect, useState } from 'react';
import { ARTIST, asset } from '../config';

export default function Nav({ admin, onAdd }) {
  const [shrink, setShrink] = useState(false);

  useEffect(() => {
    const onScroll = () => setShrink(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav${shrink ? ' shrink' : ''}`}>
      <a className="brand" href="#top">
        <span className="brand-avatar">
          <img src={asset('theme.png')} alt={`${ARTIST.name} mascot`} />
        </span>
        <span className="brand-name">{ARTIST.name}</span>
      </a>
      <nav className="nav-links">
        <a href="#top">Home</a>
        <a href="#gallery">Gallery</a>
        <a href="#about">About</a>
      </nav>
      {admin && <button className="btn btn-add" onClick={onAdd}>+ Add Art</button>}
    </header>
  );
}
