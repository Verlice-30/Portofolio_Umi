import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Reveal from "../components/Reveal.jsx";
import Lightbox from "../components/Lightbox.jsx";
import Flipbook from "../components/Flipbook.jsx";
import { projects } from "../data.js";
import { useLang, useProjectText } from "../i18n.jsx";

export default function ProjectDetail() {
  const { id } = useParams();
  const project = projects.find((p) => p.id === id);
  const { lang } = useLang();
  const en = lang === "en";

  if (!project) {
    return (
      <main className="detail-page">
        <section className="detail-header">
          <h1>{en ? "Project Not Found" : "Proyek Tidak Ditemukan"}</h1>
          <p>{en ? "The project you're looking for could not be found." : "Project yang kamu cari tidak ditemukan."}</p>
          <Link to="/projects" className="back-link">{en ? "← Back to Projects" : "← Kembali ke Proyek"}</Link>
        </section>
      </main>
    );
  }
  return <Detail key={id} p={project} />;
}

function Detail({ p }) {
  const [failed, setFailed] = useState(() => new Set());
  const [lightbox, setLightbox] = useState(null);
  const { lang, t } = useLang();
  const tp = useProjectText();
  const en = lang === "en";
  const desc = p.desc ? tp(t(p.desc)) : `${tp(p.sub)}.`;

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
      <section className="detail-header">
        <motion.p className="detail-category" {...fade(0)}>{tp(p.label)}</motion.p>
        <motion.h1 {...fade(0.1)}>{tp(p.title)}</motion.h1>
        <motion.p {...fade(0.2)}>{desc}</motion.p>
        <motion.div className="detail-meta" {...fade(0.3)}>
          <div><span>{en ? "PROJECT" : "PROYEK"}</span><p>{tp(p.type)}</p></div>
          <div><span>{en ? "YEAR" : "TAHUN"}</span><p>{p.year}</p></div>
          <div><span>{en ? "ROLE" : "PERAN"}</span><p>{tp(p.role)}</p></div>
        </motion.div>
      </section>

      {p.video && (
        <section className="detail-video-section">
          <Reveal>
            <div className="detail-video-heading">
              <h2>{en ? "GAMEPLAY VIDEO" : "VIDEO GAMEPLAY"}</h2>
              <p>{en ? "Watch the gameplay and project presentation." : "Tonton gameplay dan presentasi proyeknya."}</p>
            </div>
            <div className="detail-video-container">
              <video src={p.video} controls playsInline preload="metadata">
                {en ? "Your browser does not support video playback." : "Browser kamu tidak mendukung pemutaran video."}
              </video>
            </div>
          </Reveal>
        </section>
      )}

      {p.books.map((b) => (
        <section className="detail-book-section" key={b.title}>
          <Reveal className="detail-gallery-heading">
            <h2>{en ? "FLIP THROUGH THE BOOK" : "BUKA BUKUNYA"}</h2>
            <p>{en ? "Turn the pages one sheet at a time." : "Buka halamannya satu per satu."}</p>
          </Reveal>
          <Flipbook pages={b.pages} title={b.title} ratio={b.ratio} />
        </section>
      ))}

      {p.count > 0 && (
      <section className="detail-gallery-section">
        <Reveal className="detail-gallery-heading">
          <h2>{en ? "PROJECT GALLERY" : "GALERI PROYEK"}</h2>
          <p>{en ? "Click an image to view it in full size." : "Klik gambar untuk melihat ukuran penuh."}</p>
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
      )}

      <Lightbox images={images} index={lightbox} setIndex={setLightbox} title={p.title} />
    </main>
  );
}
