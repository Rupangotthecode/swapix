import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchArtworks, uploadArtwork, deleteArtwork, logout } from './api';
import { isAdmin as readAdmin, setToken } from './auth';
import useReveal from './useReveal';
import useKonami from './useKonami';
import burst from './burst';

import FxCanvas from './components/FxCanvas';
import MouseTrail from './components/MouseTrail';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Gallery from './components/Gallery';
import AboutSection from './components/AboutSection';
import Footer from './components/Footer';
import AddModal from './components/AddModal';
import Lightbox from './components/Lightbox';
import AdminLogin from './components/AdminLogin';

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState(null);

  // ── modes: viewer (default) vs admin ──────────────────────────
  const [admin, setAdmin] = useState(readAdmin());
  const [loginOpen, setLoginOpen] = useState(false);

  // ── fun: toast + Konami party mode ────────────────────────────
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const flash = useCallback((msg, ms = 2600) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);

  const party = useCallback(() => {
    flash('✦ PARTY MODE ✦');
    const root = document.getElementById('root');
    root?.classList.add('party');
    setTimeout(() => root?.classList.remove('party'), 2200);
    // confetti storm from random spots near the top
    let n = 0;
    const storm = setInterval(() => {
      burst(Math.random() * window.innerWidth, Math.random() * (window.innerHeight * 0.5),
        { count: 18, spread: 130, power: 1.4 });
      if (++n >= 10) clearInterval(storm);
    }, 130);
  }, [flash]);

  useKonami(party);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // tab-away easter egg: change the title when the page is hidden
  useEffect(() => {
    const original = document.title;
    const onVis = () => { document.title = document.hidden ? 'come back! ♥ — SwaPix' : original; };
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); document.title = original; };
  }, []);

  // load the wall (and reload when the filter changes)
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchArtworks(filter));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  // re-arm scroll-reveal whenever content changes
  useReveal([items, loading, filter]);

  // stats are computed from the full set, so fetch "all" once for the counters
  const [allItems, setAllItems] = useState([]);
  useEffect(() => { fetchArtworks('all').then(setAllItems).catch(() => {}); }, [items]);
  const stats = useMemo(() => ({
    total: allItems.length,
    photos: allItems.filter((i) => i.type === 'image').length,
    videos: allItems.filter((i) => i.type === 'video').length,
  }), [allItems]);

  const handleSave = async ({ file, caption }) => {
    let created;
    try {
      created = await uploadArtwork({ file, caption });
    } catch (err) {
      // expired session: close the add modal cleanly and prompt re-login
      if (err.status === 401) { endSession(err.message); return; }
      throw err; // let AddModal surface other errors inline
    }
    // keep the view consistent with the active filter
    if (filter === 'all' || filter === created.type) {
      setItems((prev) => [created, ...prev]);
    }
    setAllItems((prev) => [created, ...prev]);
    burst(window.innerWidth / 2, window.innerHeight / 3, { count: 24, spread: 140, power: 1.3 });
    flash('✦ pinned to the wall ✦');
  };

  const handleDelete = async (item) => {
    if (!admin) return; // viewers can't delete
    if (!window.confirm('Delete this piece from the wall?')) return;
    const prevItems = items;
    const prevAll = allItems;
    setItems((p) => p.filter((x) => x._id !== item._id));
    setAllItems((p) => p.filter((x) => x._id !== item._id));
    try {
      await deleteArtwork(item._id);
    } catch (err) {
      console.error(err);
      setItems(prevItems);       // roll both lists back on failure
      setAllItems(prevAll);
      if (err.status === 401) endSession(err.message);
      else flash(err.message || 'Could not delete — try again.');
    }
  };

  // session died (e.g. server restarted) → clear admin and prompt re-login
  const endSession = useCallback((msg) => {
    setToken(null);
    setAdmin(false);
    flash(msg || 'Session expired — please log in again.');
    setLoginOpen(true);
  }, [flash]);

  // add is admin-only; viewers never reach this (buttons are hidden)
  const openAdd = () => { if (admin) setModalOpen(true); };

  const handleLoginSuccess = (token) => {
    setToken(token);
    setAdmin(true);
    setLoginOpen(false);
    burst(window.innerWidth / 2, window.innerHeight / 2, { count: 28, glyphs: ['♥', '✦', '★'], power: 1.5 });
    flash('✦ welcome back, SwaPix ✦');
  };

  const handleLogout = async () => {
    await logout();
    setToken(null);
    setAdmin(false);
    setModalOpen(false);
  };

  return (
    <>
      <FxCanvas />
      <div className="scanlines" aria-hidden="true" />
      <MouseTrail />

      <Nav admin={admin} onAdd={openAdd} />
      <Hero admin={admin} onAdd={openAdd} stats={stats} onParty={party} />
      <Marquee />
      <Gallery
        items={items}
        loading={loading}
        filter={filter}
        admin={admin}
        onFilter={setFilter}
        onAdd={openAdd}
        onOpen={setLightboxItem}
        onDelete={handleDelete}
      />
      <AboutSection />
      <Footer onSecret={() => setLoginOpen(true)} />

      {toast && <div className="toast" role="status">{toast}</div>}

      {admin && (
        <div className="admin-badge" role="status">
          <span className="admin-dot" /> SwaPix mode
          <button className="admin-logout" onClick={handleLogout}>log out</button>
        </div>
      )}

      <AddModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} />
      <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
      <AdminLogin
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </>
  );
}
