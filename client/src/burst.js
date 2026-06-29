// Pixel-confetti burst — spawns themed glyphs that fly outward from a point
// and fade. Shared by the mascot, footer heart, pins and party mode.
const GLYPHS = ['♥', '✦', '★', '▪', '◆'];
const COLORS = ['#ff6b81', '#ffce3a', '#ffd23f', '#2a5b8f', '#e8a900'];

const reduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function layer() {
  let el = document.getElementById('burst-layer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'burst-layer';
    el.className = 'burst-layer';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  return el;
}

export default function burst(x, y, opts = {}) {
  if (reduced()) return;
  const { count = 14, glyphs = GLYPHS, spread = 90, power = 1 } = opts;
  const host = layer();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.color = COLORS[(Math.random() * COLORS.length) | 0];
    const angle = Math.random() * Math.PI * 2;
    const dist = (spread + Math.random() * spread) * power;
    s.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    s.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`); // bias upward
    s.style.fontSize = `${12 + Math.random() * 14}px`;
    s.style.animationDelay = `${Math.random() * 60}ms`;
    host.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}
