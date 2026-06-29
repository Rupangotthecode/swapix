import { ARTIST, asset } from "../config";

export default function AboutSection() {
  return (
    <section className="about" id="about">
      <div className="about-art reveal">
        <div className="about-frame">
          <img src={asset('theme.png')} alt={ARTIST.name} />
          <span className="about-tag">me.png</span>
        </div>
      </div>
      <div className="about-copy reveal">
        <h2 className="section-title">About {ARTIST.name}</h2>
        {ARTIST.bio.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <ul className="badges">
          <li>🎨 Illustration</li>
          <li>🕹️ Pixel Art</li>
          <li>👕 T-Shirts</li>
          <li>📸 Photography</li>
        </ul>
      </div>
    </section>
  );
}
