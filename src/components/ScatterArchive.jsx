import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Lightbox from "./Lightbox.jsx";

// Ilustrasi "bertebaran" ala referensi: kartu menyebar acak, ada yang jauh (agak blur & kecil), parallax mengikuti kursor,
// teks besar di belakang. Klik kartu = buka file asli di lightbox.
const rnd = (seed) => { let s = seed * 9301 + 49297; s = (s * 233280) % 233280; return (s % 1000) / 1000; };

export default function ScatterArchive({ images, title = "Illustration Archives" }) {
  const [lb, setLb] = useState(null);
  const [cols, setCols] = useState(3);
  const box = useRef(null);

  useEffect(() => {
    const f = () => setCols(window.innerWidth < 700 ? 2 : 3);
    f(); window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const [W, setW] = useState(1100);
  const [ratio, setRatio] = useState({});
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    images.forEach((src) => { const im = new Image(); im.onload = () => setRatio((r) => ({ ...r, [src]: im.naturalHeight / im.naturalWidth })); im.src = src; });
  }, [images]);

  // Susun per kolom terpendek (seperti masonry) lalu digeser acak supaya terlihat bertebaran.
  const { items, height } = useMemo(() => {
    const colH = Array.from({ length: cols }, (_, c) => 30 + (c % 2) * 70);
    const colW = W / cols, out = [];
    images.forEach((src, i) => {
      const far = i % 5 === 3 || i % 7 === 1;
      const cw = colW * (cols === 3 ? 0.86 : 0.9) * (far ? 0.8 : 1);
      const h = cw * (ratio[src] ?? 1.3);
      let c = 0; colH.forEach((v, k) => { if (v < colH[c] - 1) c = k; });
      const left = Math.max(14, Math.min(W - cw - 14, c * colW + (colW - cw) / 2 + (rnd(i + 3) - 0.5) * colW * 0.18));
      const top = colH[c] + (rnd(i + 11) - 0.3) * 30;
      colH[c] = top + h + 28 + rnd(i + 7) * 40;
      out.push({ src, i, far, w: cw, left, top, rot: (rnd(i + 21) - 0.5) * 7, depth: far ? 0.5 : 1.2, delay: rnd(i + 5) * 2 });
    });
    return { items: out, height: Math.max(...colH) + 60 };
  }, [images, cols, W, ratio]);

  const move = (e) => {
    const el = box.current; if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <div className="scatter" ref={box} style={{ height }} onPointerMove={move}>
      <div className="scatter-bg" aria-hidden="true">
        <span>Illustration</span><span>Archives</span>
      </div>
      {items.map((it) => (
        <motion.button key={it.src} type="button" className={`scatter-card${it.far ? " far" : ""}`}
          style={{ left: it.left, top: it.top, width: it.w, "--d": it.depth, "--r": `${it.rot}deg`, zIndex: it.far ? 1 : 2 }}
          initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }} onClick={() => setLb(it.i)} aria-label={`${title} ${it.i + 1}`}>
          <span className="scatter-float" style={{ animationDelay: `-${it.delay}s` }}>
            <img src={it.src} alt={`${title} ${it.i + 1}`} loading="lazy" draggable="false" />
          </span>
        </motion.button>
      ))}
      <Lightbox images={images.map((src) => ({ src }))} index={lb} setIndex={setLb} title={title} />
    </div>
  );
}
