import { useEffect, useRef, useState } from 'react';

export default function AddModal({ open, onClose, onSave }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [drag, setDrag] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // reset everything whenever the modal opens
  useEffect(() => {
    if (open) { setFile(null); setPreview(null); setCaption(''); setError(''); setSaving(false); }
  }, [open]);

  // build/revoke object URL for the preview
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview({ url, type: file.type.startsWith('video') ? 'video' : 'image' });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const pick = (f) => {
    if (!f) return;
    if (!/^(image|video)\//.test(f.type)) { setError('Please choose an image or video.'); return; }
    setError('');
    setFile(f);
  };

  const submit = async () => {
    if (!file) return;
    setSaving(true); setError('');
    try {
      await onSave({ file, caption });
      onClose();
    } catch (err) {
      setError(err.message || 'Upload failed');
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        <h3 className="modal-title">✦ Pin new art ✦</h3>

        <label
          className={`dropzone${drag ? ' drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*,video/*"
            hidden
            onChange={(e) => pick(e.target.files[0])}
          />
          {preview ? (
            <div className="dz-preview">
              {preview.type === 'video'
                ? <video src={preview.url} controls />
                : <img src={preview.url} alt="preview" />}
            </div>
          ) : (
            <div className="dropzone-inner">
              <span className="dz-icon">⬆</span>
              <span className="dz-text">Click or drop a <b>photo</b> or <b>video</b></span>
              <span className="dz-hint">PNG · JPG · GIF · MP4 · WEBM</span>
            </div>
          )}
        </label>

        <label className="field">
          <span>Caption</span>
          <input
            type="text"
            maxLength={120}
            placeholder="give it a title ✦"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </label>

        <div className="modal-actions">
          {error && <span className="modal-error">{error}</span>}
          <button className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={!file || saving}>
            {saving ? 'Pinning…' : 'Pin it ▸'}
          </button>
        </div>
      </div>
    </div>
  );
}
