import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Lightbox({ images, index, setIndex, title }) {
  const open = index !== null;
  const last = images.length - 1;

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
            <img src={images[index].src} alt={`${title} ${index + 1}`} />
            <p>{title} — {index + 1} / {images.length}</p>
          </motion.div>

          <button className="lightbox-nav lightbox-next" aria-label="Next image" disabled={index === last}
            onClick={(e) => { e.stopPropagation(); setIndex(index + 1); }}>&#10095;</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
