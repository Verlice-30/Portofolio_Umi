import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

// Tumpukan gambar yang bisa digeser: tarik kartu paling atas (kiri/kanan) atau pakai tombol / panah keyboard.
export default function CardStack({ images, title, en = true, ratio = 4 / 3 }) {
  const n = images.length;
  const [i, setI] = useState(0);
  const [fly, setFly] = useState(0); // arah kartu atas yang lagi terbang keluar (-1 / 1)
  const busy = useRef(false);
  const root = useRef(null);
  const wrap = (k) => ((k % n) + n) % n;

  const next = (dir = 1) => {
    if (busy.current || n < 2) return;
    busy.current = true;
    setFly(dir);
    setTimeout(() => { setI((v) => wrap(v + 1)); setFly(0); busy.current = false; }, 230);
  };
  const prev = () => { if (!busy.current && n > 1) setI((v) => wrap(v - 1)); };

  useEffect(() => {
    const el = root.current;
    const onKey = (e) => {
      if (!el || !el.contains(document.activeElement)) return;
      if (e.key === "ArrowRight") next(1);
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const show = Math.min(n, 4);
  return (
    <div className="cs" ref={root} tabIndex={0} aria-label={title}>
      <div className="cs-stage" style={{ aspectRatio: String(ratio) }}>
        {images.map((src, k) => {
          const d = wrap(k - i);
          const top = d === 0;
          const hidden = d >= show;
          const sign = d % 2 ? 1 : -1;
          const base = { x: 0, y: d * 12, scale: 1 - d * 0.05, rotate: top ? 0 : sign * (1.5 + d * 1.2), opacity: hidden ? 0 : 1 };
          return (
            <motion.div
              key={src}
              className={"cs-card" + (top ? " top" : "")}
              style={{ zIndex: n - d, pointerEvents: top ? "auto" : "none" }}
              animate={top && fly ? { x: fly * 520, rotate: fly * 18, opacity: 0, y: 0, scale: 1 } : base}
              transition={{ type: "spring", stiffness: 260, damping: 26, opacity: { duration: 0.2 } }}
              drag={top ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.7}
              whileDrag={{ cursor: "grabbing" }}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) next(info.offset.x >= 0 ? 1 : -1);
              }}
            >
              <img src={src} alt={`${title} ${k + 1}`} draggable={false} loading={d < 3 ? "eager" : "lazy"} />
            </motion.div>
          );
        })}
      </div>
      <div className="cs-bar">
        <button type="button" onClick={prev} aria-label={en ? "Previous" : "Sebelumnya"}>‹</button>
        <span className="cs-count">{i + 1} / {n}</span>
        <button type="button" onClick={() => next(1)} aria-label={en ? "Next" : "Berikutnya"}>›</button>
      </div>
      <p className="cs-hint">{en ? "Drag the top card sideways, or use the arrows" : "Geser kartu paling atas ke samping, atau pakai panah"}</p>
    </div>
  );
}
