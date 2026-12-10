import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../i18n.jsx";

// Buku yang dibuka per lembar: tiap halaman berputar pada tulang punggung (kiri) seperti membalik kertas.
// pages = array URL gambar; ratio = lebar / tinggi halaman.
function useNarrow() {
  const q = "(max-width: 700px)";
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q); const on = () => setM(mq.matches);
    mq.addEventListener("change", on); return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

// Satu sisi halaman dipecah jadi N potongan bersarang; saat dibalik tiap potongan menekuk sedikit sehingga kertas melengkung.
const N = 10;
const seg = (src, j) => ({ backgroundImage: src ? `url("${src}")` : "none", backgroundSize: `${N * 100}% 100%`,
  backgroundPosition: `${(j / (N - 1)) * 100}% 0` });
function Strip({ i, front, back }) {
  return (
    <div className={`fb2-strip${i === 0 ? " root" : ""}`}>
      <div className="fb2-face fb2-front" style={seg(front, i)}><span className="fb2-shade" /></div>
      <div className="fb2-face fb2-back" style={seg(back, N - 1 - i)}><span className="fb2-shade" /></div>
      {i < N - 1 && <Strip i={i + 1} front={front} back={back} />}
    </div>
  );
}

// Layar lebar: buku terbuka dua halaman (sampul di tengah saat tertutup). Layar sempit: satu halaman per lembar.
export default function Flipbook({ pages, title, ratio = 16 / 9 }) {
  const narrow = useNarrow();
  const { lang } = useLang();
  const en = lang === "en";
  const n = pages.length;
  // jumlah halaman ganjil: sisipkan satu halaman kosong sebelum halaman terakhir supaya halaman terakhir jadi sampul belakang
  const pg = useMemo(() => (n % 2 ? [...pages.slice(0, -1), "", pages[n - 1]] : pages), [pages, n]);
  const S = pg.length / 2;               // jumlah lembar kertas (depan + belakang)
  const spread = !narrow;
  const last = spread ? S : n - 1;
  const [cur, setCur] = useState(0);        // spread: jumlah lembar yang sudah dibalik; single: halaman aktif (0-based)
  const [flip, setFlip] = useState(-1);     // lembar yang sedang berputar (dipakai untuk z-index)
  const [full, setFull] = useState(false);
  const root = useRef(null);
  const drag = useRef(null);

  const go = useCallback((to) => setCur((c) => {
    const v = Math.max(0, Math.min(last, typeof to === "function" ? to(c) : to));
    if (spread && v !== c) { const k = v > c ? c : c - 1; setFlip(k); setTimeout(() => setFlip((f) => (f === k ? -1 : f)), 950); }
    return v;
  }), [last, spread]);
  useEffect(() => { setCur(0); }, [spread]);

  // muat dulu 2 halaman berikutnya supaya balikan terasa mulus
  useEffect(() => {
    const src = spread ? pg : pages;
    const at = spread ? cur * 2 : cur;
    [at + 1, at + 2, at + 3, at + 4].forEach((i) => { if (src[i]) { const im = new Image(); im.src = src[i]; } });
  }, [cur, pages, pg, spread]);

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
    if (e.key === "End") go(last);
  };

  const onDown = (e) => { drag.current = { x: e.clientX, t: Date.now() }; };
  const onUp = (e) => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40) { go((c) => c + (dx < 0 ? 1 : -1)); return; }
    if (Math.abs(dx) < 8) {                     // ketukan: sisi kiri = mundur, sisi kanan = maju
      const r = e.currentTarget.getBoundingClientRect();
      if (spread) {
        const mid = r.left + r.width / 2;       // sampul/sampul belakang berdiri sendiri di tengah
        go((c) => (c === 0 ? 1 : c === S ? S - 1 : c + (e.clientX < mid ? -1 : 1)));
      } else go((c) => c + (e.clientX - r.left < r.width * 0.3 ? -1 : 1));
    }
  };

  const label = !spread ? cur + 1 : cur === 0 ? 1 : cur >= S ? n : `${2 * cur}–${Math.min(n, 2 * cur + 1)}`;
  const ratioBook = spread ? ratio * 2 : ratio;

  return (
    <div ref={root} className={`fb${spread ? " fb-spread" : ""}${full ? " fb-full" : ""}`} tabIndex={0} onKeyDown={onKeyDown}
      style={{ "--fb-ratio": ratioBook, "--fb-page": ratio }} aria-label={title}>
      <div className="fb-bar">
        <span className="fb-title">{title}</span>
        <span className="fb-count">{en ? "Page" : "Halaman"} {label} / {n}</span>
        <button type="button" className="fb-icon" onClick={() => setFull((f) => !f)}
          aria-label={full ? (en ? "Close full screen" : "Tutup layar penuh") : (en ? "Full screen" : "Layar penuh")}>
          {full ? "✕" : "⤢"}
        </button>
      </div>

      <div className="fb-stage">
        {spread ? (
          <div className="fb2" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; }}>
            <div className={`fb2-book${cur === 0 ? " is-closed-front" : cur >= S ? " is-closed-back" : ""}`}>
              <span className="fb2-base fb2-base-l" style={{ opacity: cur > 0 ? 1 : 0 }} />
              <span className="fb2-base fb2-base-r" style={{ opacity: cur < S ? 1 : 0 }} />
              <div className="fb2-sheets">
                {Array.from({ length: S }, (_, k) => {
                  const turned = k < cur;
                  const z = flip === k ? 1000 : turned ? k + 1 : S - k;
                  const live = Math.abs(k - cur) <= 1 || k === cur - 1;   // dekat halaman aktif: kertas bisa melengkung
                  const near = k >= cur - 3 && k <= cur + 3;
                  const anim = flip === k ? (turned ? " bend-f" : " bend-b") : "";
                  const f = pg[2 * k], bk = pg[2 * k + 1];
                  return (
                    <div key={k} className={`fb2-sheet${turned ? " turned" : ""}${k === 0 ? " cover" : ""}${k === 0 || k === S - 1 ? " hard" : ""}${anim}`} style={{ zIndex: z }}>
                      {live && near ? <Strip i={0} front={f} back={bk} /> : (
                        <>
                          <div className="fb2-face fb2-front">
                            {near && f && <img src={f} alt={`${title} — ${en ? "page" : "halaman"} ${2 * k + 1}`} draggable={false} decoding="async" />}
                            <span className="fb2-shade" />
                          </div>
                          <div className="fb2-face fb2-back">
                            {near && bk && <img src={bk} alt={`${title} — ${en ? "page" : "halaman"} ${2 * k + 2}`} draggable={false} decoding="async" />}
                            <span className="fb2-shade" />
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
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
        )}
      </div>

      <div className="fb-nav">
        <button type="button" className="fb-btn" onClick={() => go(cur - 1)} disabled={cur === 0}
          aria-label={en ? "Previous page" : "Halaman sebelumnya"}>&#10094;</button>
        <input type="range" min="0" max={last} value={cur} onChange={(e) => go(+e.target.value)}
          aria-label={en ? "Go to page" : "Ke halaman"} />
        <button type="button" className="fb-btn" onClick={() => go(cur + 1)} disabled={cur === last}
          aria-label={en ? "Next page" : "Halaman berikutnya"}>&#10095;</button>
      </div>
      <p className="fb-hint">{en ? "Tap, swipe, or use ← → to turn the page." : "Ketuk, geser, atau pakai ← → untuk membalik halaman."}</p>
    </div>
  );
}
