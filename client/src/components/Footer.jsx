import { ARTIST } from '../config';
import burst from '../burst';

export default function Footer({ onSecret }) {
  const popHearts = (e) => burst(e.clientX, e.clientY, { count: 12, glyphs: ['♥'] });
  return (
    <footer className="footer">
      <div className="footer-pixels" aria-hidden="true" />
      <p>made with <span className="beat" onClick={popHearts} title="♥">♥</span> &amp; pixels — <strong>{ARTIST.name}</strong></p>
      <p className="tiny">
        © {new Date().getFullYear()} {ARTIST.name} · pixel art portfolio
        {/* easter egg: looks like a stray decorative pixel, opens the admin gate */}
        <button
          type="button"
          className="secret-pixel"
          aria-label="✦"
          title=""
          onClick={onSecret}
        />
      </p>
    </footer>
  );
}
