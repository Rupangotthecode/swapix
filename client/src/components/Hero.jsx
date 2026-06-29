import { useEffect, useRef, useState } from 'react';
import { ARTIST, asset } from '../config';
import burst from '../burst';

const QUIPS = [
  'hi there ♥', 'click click ✦', 'boop!', 'pixel power ★',
  'made with love ♥', 'one square at a time ▦', "you're cute ✦", 'wheee!',
];

export default function Hero({ admin, onAdd, stats, onParty }) {
  const typed = useTypewriter(ARTIST.taglines);
  const stageRef = useRef(null);
  const [quip, setQuip] = useState(null);
  const quipTimer = useRef(null);
  const taps = useRef(0);      // consecutive quick taps
  const lastTap = useRef(0);   // timestamp of the previous tap

  // click/tap the mascot → wiggle, spray hearts, and say something.
  // 7 quick taps in a row trigger PARTY MODE (touch-friendly Konami).
  const onMascotClick = (e) => {
    burst(e.clientX, e.clientY, { count: 16, glyphs: ['♥', '✦', '★'] });
    const stage = stageRef.current;
    if (stage) { stage.classList.remove('clicked'); void stage.offsetWidth; stage.classList.add('clicked'); }

    const now = performance.now();
    taps.current = now - lastTap.current < 800 ? taps.current + 1 : 1;
    lastTap.current = now;

    const partied = taps.current >= 7;
    if (partied) { taps.current = 0; onParty?.(); }

    setQuip(partied ? 'party time! ✦' : QUIPS[(Math.random() * QUIPS.length) | 0]);
    clearTimeout(quipTimer.current);
    quipTimer.current = setTimeout(() => setQuip(null), 1600);
  };
  useEffect(() => () => clearTimeout(quipTimer.current), []);

  // subtle parallax of the mascot following the cursor
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onMove = (e) => {
      const dx = (e.clientX / window.innerWidth - 0.5) * 18;
      const dy = (e.clientY / window.innerHeight - 0.5) * 14;
      stage.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <section className="hero" id="top">
      <div className="clouds" aria-hidden="true">
        <span className="cloud c1" /><span className="cloud c2" /><span className="cloud c3" />
      </div>

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="kicker reveal">✦ welcome to the pixel studio ✦</p>
          <h1 className="title reveal">
            <span className="title-line">Hi, I'm</span>
            <span className="title-big">{ARTIST.name}</span>
          </h1>
          <p className="tagline"><span>{typed}</span><span className="caret">▮</span></p>
          <div className="hero-cta reveal">
            <a href="#gallery" className="btn btn-primary">View Gallery ▸</a>
            {admin && <button className="btn btn-ghost" onClick={onAdd}>+ Add your art</button>}
          </div>
          <div className="hero-stats reveal">
            <div className="stat"><b><CountUp value={stats.total} /></b><span>pieces</span></div>
            <div className="stat"><b><CountUp value={stats.photos} /></b><span>photos</span></div>
            <div className="stat"><b><CountUp value={stats.videos} /></b><span>videos</span></div>
          </div>
        </div>

        <div className="hero-art">
          <div className="mascot-stage" ref={stageRef}>
            <div className="mascot-glow" />
            {quip && <span className="mascot-bubble">{quip}</span>}
            <img
              src={asset('theme.png')}
              className="mascot"
              alt={`Pixel illustration of ${ARTIST.name}`}
              onClick={onMascotClick}
              title="click me!"
            />
            <div className="mascot-shadow" />
            <span className="float-heart h1">♥</span>
            <span className="float-heart h2">✦</span>
            <span className="float-heart h3">★</span>
          </div>
        </div>
      </div>

      <div className="scroll-hint" aria-hidden="true">scroll ▾</div>
    </section>
  );
}

// typewriter that cycles through the tagline list
function useTypewriter(words) {
  const [text, setText] = useState('');
  useEffect(() => {
    let w = 0, i = 0, deleting = false, timer;
    const step = () => {
      const word = words[w % words.length];
      i = deleting ? i - 1 : i + 1;
      setText(word.slice(0, i));
      let delay = deleting ? 45 : 90;
      if (!deleting && i === word.length) { deleting = true; delay = 1400; }
      else if (deleting && i === 0) { deleting = false; w++; delay = 350; }
      timer = setTimeout(step, delay);
    };
    timer = setTimeout(step, 400);
    return () => clearTimeout(timer);
  }, [words]);
  return text;
}

// animates the number up to its new value whenever it changes
function CountUp({ value, ms = 650 }) {
  const [n, setN] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value); prev.current = value; return;
    }
    const from = prev.current, to = value, start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else prev.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{n}</>;
}
