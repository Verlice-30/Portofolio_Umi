import { useEffect, useRef, useState } from "react";
import Lightbox from "./Lightbox";

// Slide ala postingan carousel Instagram: geser kiri/kanan (swipe, tombol, atau panah keyboard), titik penanda, klik untuk zoom.
export default function IGPost({ images, title, sub, ratio = 1 }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [lb, setLb] = useState(null);
  const n = images.length;

  const go = (k) => {
    const el = ref.current; if (!el) return;
    const t = Math.max(0, Math.min(n - 1, k));
    el.scrollTo({ left: t * el.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = ref.current; if (!el) return;
    setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  useEffect(() => { const el = ref.current; if (el) el.scrollLeft = 0; setI(0); }, [images]);

  return (
    <article className="ig" aria-label={title}>
      <header className="ig-head">
        <span className="ig-av">U</span>
        <span className="ig-who"><b>umi.nur</b><small>{sub}</small></span>
      </header>
      <div className="ig-stage" style={{ aspectRatio: String(ratio) }} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
        <div className="ig-track" ref={ref} onScroll={onScroll}>
          {images.map((src, k) => (
            <div className="ig-slide" key={src} onClick={() => setLb(k)}>
              <img src={src} alt={`${title} ${k + 1}`} loading={k < 2 ? "eager" : "lazy"} draggable={false} />
            </div>
          ))}
        </div>
        {n > 1 && <span className="ig-count">{i + 1}/{n}</span>}
        {i > 0 && <button className="ig-nav prev" onClick={() => go(i - 1)} aria-label="Sebelumnya">‹</button>}
        {i < n - 1 && <button className="ig-nav next" onClick={() => go(i + 1)} aria-label="Berikutnya">›</button>}
      </div>
      {n > 1 && (
        <div className="ig-dots" role="tablist">
          {images.map((_, k) => <button key={k} className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Slide ${k + 1}`} />)}
        </div>
      )}
      <footer className="ig-cap"><b>{title}</b></footer>
      <Lightbox images={images.map((src) => ({ src }))} index={lb} setIndex={setLb} title={title} />
    </article>
  );
}
