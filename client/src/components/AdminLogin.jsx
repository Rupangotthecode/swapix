import { useEffect, useRef, useState } from 'react';
import { login } from '../api';
import { asset } from '../config';

// The hidden admin gate. Opened by the disguised easter-egg pixel in the footer.
export default function AdminLogin({ open, onClose, onSuccess }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  // reset + focus whenever it opens
  useEffect(() => {
    if (open) {
      setPassword(''); setError(''); setBusy(false);
      // focus after the pop-in animation begins
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [open]);

  // close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e) => {
    e?.preventDefault();
    if (!password || busy) return;
    setBusy(true); setError('');
    try {
      const { token } = await login(password);
      onSuccess(token);
    } catch (err) {
      setError(err.message || 'Wrong password.');
      setBusy(false);
      setPassword('');
      inputRef.current?.focus();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal admin-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Admin login"
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="admin-mascot"><img src={asset('theme.png')} alt="" /></div>
        <h3 className="modal-title">are you SwaPix?</h3>
        <p className="admin-sub">whisper the secret word ✦</p>

        <label className="field">
          <span>Secret password</span>
          <input
            ref={inputRef}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="off"
          />
        </label>

        <div className="modal-actions">
          {error && <span className="modal-error">{error}</span>}
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Not me
          </button>
          <button type="submit" className="btn btn-primary" disabled={!password || busy}>
            {busy ? 'Checking…' : "It's me ▸"}
          </button>
        </div>
      </form>
    </div>
  );
}
