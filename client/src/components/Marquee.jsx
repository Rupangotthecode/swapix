import { MARQUEE_ITEMS } from '../config';

export default function Marquee() {
  // duplicated so the loop is seamless
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {items.map((it, i) => (
          <span key={i} className={/[A-Z]/.test(it) ? '' : 'star'}>{it}</span>
        ))}
      </div>
    </div>
  );
}
