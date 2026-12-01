import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Reveal from "../components/Reveal.jsx";
import Lightbox from "../components/Lightbox.jsx";
import PixelFlower from "../components/PixelFlower.jsx";
import { projects } from "../data.js";

export default function ProjectDetail() {
  const { id } = useParams();
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <main className="detail-page">
        <section className="detail-header">
          <h1>Project Not Found</h1>
          <p>Project yang kamu cari tidak ditemukan.</p>
          <Link to="/projects" className="back-link">← Back to Projects</Link>
        </section>
      </main>
    );
  }
  return <Detail key={id} p={project} />;
}

function Detail({ p }) {
  const [failed, setFailed] = useState(() => new Set());
  const [lightbox, setLightbox] = useState(null);

  // gambar yang gagal dimuat otomatis dibuang (sama seperti image.onerror sebelumnya)
  const images = Array.from({ length: p.count }, (_, i) => i + 1)
    .filter((n) => !failed.has(n))
    .map((n) => ({ n, src: `/images/${p.prefix}-${n}.jpg` }));

  const fade = (delay) => ({
    initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay },
  });

  return (
    <main className="detail-page">
      <PixelFlower />
      <section className="detail-header">
        <motion.p className="detail-category" {...fade(0)}>{p.label}</motion.p>
        <motion.h1 {...fade(0.1)}>{p.title}</motion.h1>
        <motion.p {...fade(0.2)}>{p.desc}</motion.p>
        <motion.div className="detail-meta" {...fade(0.3)}>
          <div><span>PROJECT</span><p>{p.type}</p></div>
          <div><span>YEAR</span><p>{p.year}</p></div>
          <div><span>ROLE</span><p>{p.role}</p></div>
        </motion.div>
      </section>

      {p.video && (
        <section className="detail-video-section">
          <Reveal>
            <div className="detail-video-heading">
              <h2>GAMEPLAY VIDEO</h2>
              <p>Watch the gameplay and project presentation.</p>
            </div>
            <div className="detail-video-container">
              <video src={p.video} controls playsInline preload="metadata">
                Browser kamu tidak mendukung pemutaran video.
              </video>
            </div>
          </Reveal>
        </section>
      )}

      <section className="detail-gallery-section">
        <Reveal className="detail-gallery-heading">
          <h2>PROJECT GALLERY</h2>
          <p>Click an image to view it in full size.</p>
        </Reveal>

        <div className="detail-gallery">
          {/* semua gambar dirender agar onError bisa mendeteksi file yang tidak ada */}
          {Array.from({ length: p.count }, (_, i) => i + 1).map((n) =>
            failed.has(n) ? null : (
              <Reveal key={n} delay={(n % 2) * 0.1}>
                <div className="detail-image"
                  onClick={() => setLightbox(images.findIndex((im) => im.n === n))}>
                  <img src={`/images/${p.prefix}-${n}.jpg`} alt={`${p.title} - Image ${n}`} loading="lazy"
                    onError={() => setFailed((s) => new Set(s).add(n))} />
                </div>
              </Reveal>
            )
          )}
        </div>
      </section>

      <Lightbox images={images} index={lightbox} setIndex={setLightbox} title={p.title} />
    </main>
  );
}
