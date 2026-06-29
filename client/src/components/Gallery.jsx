import burst from "../burst";
import { mediaUrl } from "../api";
import { asset } from "../config";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "image", label: "Photos" },
  { key: "video", label: "Videos" },
];

export default function Gallery({
  items,
  loading,
  filter,
  admin,
  onFilter,
  onAdd,
  onOpen,
  onDelete,
}) {
  return (
    <section className="gallery-section" id="gallery">
      <div className="section-head reveal">
        <h2 className="section-title">The Wall</h2>
        <p className="section-sub">
          A growing pixel-board of art, photos &amp; motion.
        </p>
        <div className="gallery-controls">
          <div className="filters">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={`chip${filter === f.key ? " active" : ""}`}
                onClick={() => onFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          {admin && (
            <button className="btn btn-primary" onClick={onAdd}>
              + Add Art
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="loading">loading the wall…</p>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <img src={asset('theme.png')} alt="" className="empty-mascot" />
          {admin ? (
            <>
              <p>The wall is empty! Pin your first piece of art ✦</p>
              <button className="btn btn-primary" onClick={onAdd}>
                + Add Art
              </button>
            </>
          ) : (
            <p>Nothing on the wall yet — check back soon ✦</p>
          )}
        </div>
      ) : (
        <div className="masonry">
          {items.map((it) => (
            <Pin
              key={it._id}
              item={it}
              admin={admin}
              onOpen={onOpen}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function Pin({ item, admin, onOpen, onDelete }) {
  const open = (e) => {
    burst(e.clientX, e.clientY, { count: 8, spread: 60 });
    onOpen(item);
  };
  return (
    <figure className="pin" onClick={open}>
      <span className="pin-type">
        {item.type === "video" ? "▶ VIDEO" : "✦ PHOTO"}
      </span>
      {admin && (
        <button
          className="pin-del"
          title="Delete"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item);
          }}
        >
          ✕
        </button>
      )}
      {item.type === "video" ? (
        <>
          <video
            className="pin-media"
            src={mediaUrl(item.url)}
            muted
            preload="metadata"
          />
          <span className="pin-play">▶</span>
        </>
      ) : (
        <img
          className="pin-media"
          src={mediaUrl(item.url)}
          alt={item.caption || "artwork"}
          loading="lazy"
        />
      )}
      {item.caption && (
        <figcaption className="pin-cap">{item.caption}</figcaption>
      )}
    </figure>
  );
}
