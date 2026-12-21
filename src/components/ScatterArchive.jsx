import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Lightbox from "./Lightbox.jsx";

// Ilustrasi "bertebaran" ala referensi: kartu menyebar acak, ada yang jauh (agak blur & kecil), parallax mengikuti kursor,
// teks besar di belakang. Klik kartu = buka file asli di lightbox.
const lerp = (a, b, p) => a + (b - a) * p;
const rnd = (seed) => { let s = seed * 9301 + 49297; s = (s * 233280) % 233280; return (s % 1000) / 1000; };

export default function ScatterArchive({ images, title = "Illustration Archives", bgWords = ["Illustration", "Archives"], auto = false }) {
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

  // Posisi sebar dirancang tangan (left %, lebar %, top x lebar layar), renggang. Setelah gambar asli, ditambah salinan kecil
  // samar sebagai pengisi supaya terkesan banyak; klik salinan tetap membuka karya aslinya.
  const SLOTS = cols === 2
    ? [[3, 44, 0], [60, 34, 0.2], [34, 42, 0.95], [3, 34, 1.45], [52, 44, 2.0], [4, 44, 2.6], [58, 34, 3.2], [8, 40, 3.75], [40, 44, 4.3], [5, 38, 4.95]]
    : [[3, 19, 0.02], [32, 14, 0.0], [54, 20, 0.1], [82, 13, 0.04], [14, 17, 0.42], [40, 21, 0.4], [70, 18, 0.5], [2, 13, 0.86], [26, 18, 0.9], [56, 17, 1.0]];
  const FILL = cols === 2
    ? [[70, 20, 0.7], [20, 20, 0.62], [74, 22, 1.5], [26, 20, 2.1], [70, 22, 2.85], [32, 20, 3.4], [72, 20, 4.0], [18, 20, 4.6]]
    : [[22, 9, 0.02], [92, 8, 0.3], [64, 10, 0.34], [1, 10, 0.4], [48, 9, 0.66], [86, 10, 0.72], [14, 10, 0.72], [40, 9, 1.18], [78, 9, 1.0], [6, 9, 1.1]];
  const PITCH = cols === 2 ? 5.6 : 1.5;
  const { items, height } = useMemo(() => {
    if (auto) {
      // Susunan otomatis (bebas, tidak kaku) untuk jumlah gambar berapa pun: tiap kartu mencoba beberapa posisi acak
      // lalu dipilih yang paling atas, dengan jarak minimal ke kartu lain -> terkesan bertebaran tapi tidak saling tindih.
      const r2 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      const two = cols === 2;
      const mx = (two ? 0.035 : 0.03) * W, my = (two ? 0.06 : 0.045) * W;
      const placed = [];
      const find = (w, h, seed, tries, free) => {
        let best = null;
        for (let k = 0; k < tries; k++) {
          const x = 0.02 * W + r2(seed * 7.3 + k * 13.1) * (W * 0.96 - w);
          let top = 40;
          for (const r of placed) if (x < r.x + r.w + mx && x + w > r.x - mx) top = Math.max(top, r.y + r.h + my);
          if (free && placed.some((r) => x < r.x + r.w + mx && x + w > r.x - mx && top > r.y - 1 && top < r.y + r.h)) continue;
          const score = top + r2(seed * 3.7 + k * 5.9) * 0.12 * W;
          if (!best || score < best.score) best = { x, top, score };
        }
        return best;
      };
      const list = images.map((src, i) => {
        const far = i % 5 === 3;
        const wp = (two ? lerp(0.36, 0.5, r2(i + 3)) : lerp(0.17, 0.27, r2(i + 3))) * (far ? 0.72 : 1);
        const w = wp * W, h = w * (ratio[src] ?? 1.2);
        const pos = find(w, h, i + 1, 16, false);
        placed.push({ x: pos.x, y: pos.top, w, h });
        return { src, i, far, w, left: pos.x, top: pos.top, rot: (r2(i + 21) - 0.5) * 9, depth: far ? 0.45 : 1.3, delay: r2(i + 5) * 2 };
      });
      const total = Math.max(...placed.map((r) => r.y + r.h));
      // kartu kecil samar pengisi di celah kosong (di belakang)
      const fills = [];
      const nFill = two ? 5 : 9;
      for (let k = 0; k < nFill; k++) {
        const w = (two ? 0.2 : 0.09) * W * (0.9 + r2(k + 50) * 0.3), i = (k * 3 + 2) % images.length, h = w * (ratio[images[i]] ?? 1.2);
        for (let t = 0; t < 60; t++) {
          const x = 0.02 * W + r2(k * 11.3 + t * 2.7 + 90) * (W * 0.96 - w), y = 40 + r2(k * 5.1 + t * 3.3 + 120) * Math.max(10, total - h - 40);
          const hit = placed.some((r) => x < r.x + r.w + mx * 0.6 && x + w > r.x - mx * 0.6 && y < r.y + r.h + my * 0.5 && y + h > r.y - my * 0.5);
          if (!hit) { placed.push({ x, y, w, h }); fills.push({ src: images[i], i, far: true, fill: true, w, left: x, top: y, rot: (r2(k + 60) - 0.5) * 16, depth: 0.25, delay: r2(k + 70) * 2 }); break; }
        }
      }
      return { items: [...fills, ...list], height: total + 100 };
    }
    // gambar pertama = "hero": besar, di tengah paling atas; sisanya disebar di bawahnya
    const heroW = (cols === 2 ? 0.88 : 0.52) * W, heroH = heroW * (ratio[images[0]] ?? 0.7), shift = heroH + 0.06 * W;
    const out = images.map((src, i) => {
      if (i === 0) return { src, i, far: false, w: heroW, left: (W - heroW) / 2, top: 40, rot: -1.5, depth: 0.9, delay: 0 };
      const j = i - 1, [l, wp, ty] = SLOTS[j % 10], far = [1, 3, 7].includes(j % 10);
      const w = (wp / 100) * W, top = (ty + Math.floor(j / 10) * PITCH) * W + 40 + shift;
      return { src, i, far, w, left: (l / 100) * W, top, rot: (rnd(i + 21) - 0.5) * 10, depth: far ? 0.45 : 1.3, delay: rnd(i + 5) * 2 };
    });
    const fill = FILL.map(([l, wp, ty], k) => {
      const i = (k * 3 + 2) % images.length, w = (wp / 100) * W;
      return { src: images[i], i, far: true, fill: true, w, left: (l / 100) * W, top: ty * W + 40 + shift, rot: (rnd(k + 60) - 0.5) * 16, depth: 0.25, delay: rnd(k + 70) * 2 };
    });
    const all = [...fill, ...out];
    return { items: all, height: Math.max(...all.map((o) => o.top + o.w * (ratio[o.src] ?? 1.3))) + 140 };
  }, [images, cols, W, ratio, auto]);

  // bunga matahari & daisy yang ikut "ngambang" di antara kartu
  const flowers = useMemo(() => {
    const n = cols === 2 ? Math.max(5, Math.round(height / (W * 1.1))) : Math.max(10, Math.round(height / (W * 0.2)));
    return Array.from({ length: n }, (_, k) => {
      const sun = k % 4 !== 3, size = cols === 2 ? W * (0.22 + ((k * 0.43) % 1) * 0.1) : W * (0.07 + ((k * 0.43) % 1) * 0.07);
      return { k, sun, size, left: (0.04 + ((k * 0.618 + 0.13) % 1) * 0.9) * W - size / 2, top: ((k + 0.25 + rnd(k + 140) * 0.6) / n) * (height - 120) + 20,
        depth: 0.6 + ((k * 0.37) % 1) * 1.6, spin: 16 + rnd(k + 160) * 16, dir: k % 2 ? 1 : -1, front: k % 4 === 0, delay: rnd(k + 170) * 5 };
    });
  }, [height, W, cols]);

  const move = (e) => {
    const el = box.current; if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <div className="scatter" ref={box} style={{ height }} onPointerMove={move}>
      <div className="scatter-bg" aria-hidden="true"><div><span>{bgWords[0]}</span><span>{bgWords[1]}</span></div></div>
      {items.map((it) => (
        <motion.button key={it.src + (it.fill ? "-f" + it.left : "")} type="button" className={`scatter-card${it.far ? " far" : ""}${it.fill ? " fill" : ""}`}
          style={{ left: it.left, top: it.top, width: it.w, "--d": it.depth, "--r": `${it.rot}deg`, zIndex: it.fill ? 0 : it.far ? 1 : 2 }}
          initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }} onClick={() => setLb(it.i)} aria-label={`${title} ${it.i + 1}`}>
          <span className="scatter-float" style={{ animationDelay: `-${it.delay}s` }}>
            <img src={it.src} alt={`${title} ${it.i + 1}`} loading="lazy" draggable="false" />
          </span>
        </motion.button>
      ))}
      {flowers.map((f) => (
        <span key={"fl" + f.k} className="scatter-flower" aria-hidden="true"
          style={{ left: f.left, top: f.top, width: f.size, "--d": f.depth, zIndex: f.front ? 4 : 0 }}>
          <img src={f.sun ? "/images/sf-sun.webp" : "/images/sf-daisy.webp"} alt="" draggable="false"
            style={{ "--spin": `${f.spin}s`, "--dir": f.dir > 0 ? "normal" : "reverse", animationDelay: `-${f.delay}s, -${f.delay * 1.3}s` }} />
        </span>
      ))}
      <Lightbox images={images.map((src) => ({ src }))} index={lb} setIndex={setLb} title={title} />
    </div>
  );
}
