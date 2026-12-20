import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Lightbox({ images, index, setIndex, title }) {
  const open = index !== null;
  const last = images.length - 1;
  const [z, setZ] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef(null), moved = useRef(false);
  useEffect(() => { setZ({ k: 1, x: 0, y: 0 }); }, [index]);
  const zoomTo = (k) => setZ((o) => { const n = Math.max(1, Math.min(6, k)); return n === 1 ? { k: 1, x: 0, y: 0 } : { ...o, k: n }; });
  const onWheel = (e) => { e.stopPropagation(); zoomTo(z.k * (e.deltaY < 0 ? 1.2 : 1 / 1.2)); };
  const pDown = (e) => { if (z.k <= 1) return; drag.current = { x: e.clientX - z.x, y: e.clientY - z.y }; moved.current = false; e.currentTarget.setPointerCapture(e.pointerId); };
  const pMove = (e) => { if (!drag.current) return; moved.current = true; setZ((o) => ({ ...o, x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })); };
  const pUp = () => { drag.current = null; };

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, last));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, last, setIndex]);

  return (
    <AnimatePresence>
      {open && images[index] && (
        <motion.div className="lightbox active"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={() => setIndex(null)}>
          <button className="lightbox-close" aria-label="Close" onClick={() => setIndex(null)}>&times;</button>
          <button className="lightbox-nav lightbox-prev" aria-label="Previous image" disabled={index === 0}
            onClick={(e) => { e.stopPropagation(); setIndex(index - 1); }}>&#10094;</button>

          <motion.div key={index} className="lightbox-content"
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()}>
            <div className="lb-zoom" onWheel={onWheel} onDoubleClick={() => zoomTo(z.k > 1 ? 1 : 2.5)}
              onPointerDown={pDown} onPointerMove={pMove} onPointerUp={pUp} onPointerCancel={pUp}
              style={{ cursor: z.k > 1 ? "grab" : "zoom-in", touchAction: z.k > 1 ? "none" : "pan-y" }}>
              <img src={images[index].src} alt={`${title} ${index + 1}`} draggable={false}
                style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.k})`, transition: drag.current ? "none" : "transform .15s ease-out" }} />
            </div>
            <div className="lb-tools" onClick={(e) => e.stopPropagation()}>
              <button type="button" aria-label="Zoom out" onClick={() => zoomTo(z.k / 1.4)} disabled={z.k <= 1}>−</button>
              <span>{Math.round(z.k * 100)}%</span>
              <button type="button" aria-label="Zoom in" onClick={() => zoomTo(z.k * 1.4)} disabled={z.k >= 6}>+</button>
              <button type="button" onClick={() => zoomTo(1)} disabled={z.k <= 1}>Reset</button>
            </div>
            <p>{title} — {index + 1} / {images.length}</p>
          </motion.div>

          <button className="lightbox-nav lightbox-next" aria-label="Next image" disabled={index === last}
            onClick={(e) => { e.stopPropagation(); setIndex(index + 1); }}>&#10095;</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
