import { useEffect, useRef } from 'react';

// Pixel-particle backdrop: drifting hearts, sparkles and squares in theme colors.
const GLYPHS = ['♥', '✦', '★', '▪', '◆'];
const COLORS = ['#ff6b81', '#ffce3a', '#ffd23f', '#2a5b8f', '#e8a900'];

export default function FxCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let particles = [];
    let w, h;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    const seed = () => {
      const count = reduce ? 0 : Math.min(70, Math.floor(window.innerWidth / 22));
      particles = Array.from({ length: count }, () => makeParticle(true));
    };

    function makeParticle(initial) {
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 20,
        size: 8 + Math.random() * 16,
        speed: 0.3 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.6,
        glyph: GLYPHS[(Math.random() * GLYPHS.length) | 0],
        color: COLORS[(Math.random() * COLORS.length) | 0],
        alpha: 0.25 + Math.random() * 0.45,
        spin: (Math.random() - 0.5) * 0.04,
        rot: Math.random() * Math.PI,
      };
    }

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.y -= p.speed;
        p.x += p.drift;
        p.rot += p.spin;
        if (p.y < -30) Object.assign(p, makeParticle(false));
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.font = `${p.size}px "Press Start 2P", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(p.glyph, 0, 0);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    seed();
    if (!reduce) tick();

    const onResize = () => { resize(); seed(); };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas id="fx" ref={ref} aria-hidden="true" />;
}
