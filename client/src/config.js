// Resolve a file from /public against the app base (handles GitHub Pages
// subpaths, where BASE_URL is "/<repo>/" instead of "/").
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`;

// ── Edit these to rebrand the portfolio ─────────────────────────
export const ARTIST = {
  name: 'SwaPix',
  taglines: [
    'pixel-hearted artist ✦',
    'one square at a time ▦',
    'art · photos · motion ♥',
    'welcome to my wall ▸',
  ],
  bio: [
    "SwaPix is a pixel-hearted artist who turns everyday moments into tiny glowing worlds. From hand-drawn T-Shirts to Canvas Art, she crafts each piece with care, blending nostalgia and modernity in a unique visual language. ✦",
    "This wall is a living sketchbook — add a photo or a video, give it a caption, and watch it pin itself into the collection. ✦",
  ],
};

export const MARQUEE_ITEMS = [
  'PIXEL ART', '✦', 'ILLUSTRATION', '★', 'PHOTOGRAPHY', '♥',
  'MOTION', '✦', 'STOP-MOTION', '★', 'SKETCHBOOK', '♥',
];
