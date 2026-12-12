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

  // Posisi sebar dirancang tangan (left %, lebar %, top x lebar layar); lebih dari 10 gambar mengulang pola ke bawah.
  const SLOTS = cols === 2
    ? [[3, 50, 0], [58, 38, 0.1], [40, 50, 0.62], [2, 40, 0.78], [46, 46, 1.3], [4, 52, 1.42], [52, 42, 1.95], [2, 44, 2.15], [38, 52, 2.55], [5, 46, 2.85]]
    : [[4, 22, 0.02], [30, 17, 0], [52, 24, 0.07], [80, 16, 0.03], [14, 20, 0.3], [38, 25, 0.26], [68, 22, 0.34], [3, 16, 0.6], [24, 22, 0.58], [54, 21, 0.66]];
  const PITCH = cols === 2 ? 3.4 : 1.1;
  const { items, height } = useMemo(() => {
    const out = images.map((src, i) => {
      const [l, wp, ty] = SLOTS[i % 10], far = [1, 3, 7].includes(i % 10);
      const w = (wp / 100) * W, top = (ty + Math.floor(i / 10) * PITCH) * W + 30;
      return { src, i, far, w, left: (l / 100) * W, top, rot: (rnd(i + 21) - 0.5) * 10, depth: far ? 0.45 : 1.3, delay: rnd(i + 5) * 2 };
    });
    return { items: out, height: Math.max(...out.map((o) => o.top + o.w * (ratio[o.src] ?? 1.3))) + 120 };
  }, [images, cols, W, ratio]);

  const move = (e) => {
    const el = box.current; if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <div className="scatter" ref={box} style={{ height }} onPointerMove={move}>
      <div className="scatter-bg" aria-hidden="true"><div><span>Illustration</span><span>Archives</span></div></div>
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
