import { useEffect } from 'react';

// Sprinkles a little pixel sparkle that floats up wherever the cursor moves.
const GLYPHS = ['✦', '♥', '★', '▪'];
const COLORS = ['#ff6b81', '#ffce3a', '#2a5b8f'];

export default function MouseTrail() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.getElementById('trail');
    if (!layer) return;
    let last = 0;

    const onMove = (e) => {
      const now = performance.now();
      if (now - last < 60) return; // throttle
      last = now;
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      s.style.color = COLORS[(Math.random() * COLORS.length) | 0];
      layer.appendChild(s);
      setTimeout(() => s.remove(), 700);
    };

    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return <div className="trail-layer" id="trail" aria-hidden="true" />;
}
