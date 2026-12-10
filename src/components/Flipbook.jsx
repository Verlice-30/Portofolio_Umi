import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "../i18n.jsx";

// Buku yang dibuka per lembar: tiap halaman berputar pada tulang punggung (kiri) seperti membalik kertas.
// pages = array URL gambar; ratio = lebar / tinggi halaman.
export default function Flipbook({ pages, title, ratio = 16 / 9 }) {
  const { lang } = useLang();
  const en = lang === "en";
  const n = pages.length;
  const [cur, setCur] = useState(0);        // jumlah lembar yang sudah dibalik = halaman aktif (0-based)
  const [full, setFull] = useState(false);
  const root = useRef(null);
  const drag = useRef(null);

  const go = useCallback((to) => setCur((c) => Math.max(0, Math.min(n - 1, typeof to === "function" ? to(c) : to))), [n]);

  // muat dulu 2 halaman berikutnya supaya balikan terasa mulus
  useEffect(() => {
    [cur + 1, cur + 2].forEach((i) => { if (pages[i]) { const im = new Image(); im.src = pages[i]; } });
  }, [cur, pages]);

  useEffect(() => {
    if (!full) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [full]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go((c) => c + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go((c) => c - 1); }
    if (e.key === "Home") go(0);
    if (e.key === "End") go(n - 1);
  };

  const onDown = (e) => { drag.current = { x: e.clientX, t: Date.now() }; };
  const onUp = (e) => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40) { go((c) => c + (dx < 0 ? 1 : -1)); return; }
    if (Math.abs(dx) < 8) {                     // ketukan: sisi kiri = mundur, selain itu maju
      const r = e.currentTarget.getBoundingClientRect();
      go((c) => c + (e.clientX - r.left < r.width * 0.3 ? -1 : 1));
    }
  };

  return (
    <div ref={root} className={`fb${full ? " fb-full" : ""}`} tabIndex={0} onKeyDown={onKeyDown}
      style={{ "--fb-ratio": ratio }} aria-label={title}>
      <div className="fb-bar">
        <span className="fb-title">{title}</span>
        <span className="fb-count">{en ? "Page" : "Halaman"} {cur + 1} / {n}</span>
        <button type="button" className="fb-icon" onClick={() => setFull((f) => !f)}
          aria-label={full ? (en ? "Close full screen" : "Tutup layar penuh") : (en ? "Full screen" : "Layar penuh")}>
          {full ? "✕" : "⤢"}
        </button>
      </div>

      <div className="fb-stage">
        <div className="fb-book" onPointerDown={onDown} onPointerUp={onUp}
          onPointerCancel={() => { drag.current = null; }}>
          {pages.map((src, i) => {
            const near = i >= cur - 3 && i <= cur + 3;
            return (
              <div key={src} className={`fb-sheet${i < cur ? " turned" : ""}${i === cur ? " current" : ""}`}
                style={{ zIndex: n - i }} aria-hidden={i !== cur}>
                {near && <img src={src} alt={`${title} — ${en ? "page" : "halaman"} ${i + 1}`} draggable={false} decoding="async" />}
                <span className="fb-shade" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="fb-nav">
        <button type="button" className="fb-btn" onClick={() => go(cur - 1)} disabled={cur === 0}
          aria-label={en ? "Previous page" : "Halaman sebelumnya"}>&#10094;</button>
        <input type="range" min="0" max={n - 1} value={cur} onChange={(e) => go(+e.target.value)}
          aria-label={en ? "Go to page" : "Ke halaman"} />
        <button type="button" className="fb-btn" onClick={() => go(cur + 1)} disabled={cur === n - 1}
          aria-label={en ? "Next page" : "Halaman berikutnya"}>&#10095;</button>
      </div>
      <p className="fb-hint">{en ? "Tap, swipe, or use ← → to turn the page." : "Ketuk, geser, atau pakai ← → untuk membalik halaman."}</p>
    </div>
  );
}
