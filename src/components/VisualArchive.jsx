import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Lightbox from "./Lightbox.jsx";
import { archive } from "../data.js";
import { useLang } from "../i18n.jsx";

const FIRST = 16; // jumlah karya yang tampil sebelum tombol "lihat semua"

export default function VisualArchive() {
  const { lang } = useLang();
  const en = lang === "en";
  const [showAll, setShowAll] = useState(false);
  const [index, setIndex] = useState(null);
  const items = showAll ? archive : archive.slice(0, FIRST);
  const images = archive.map(([n]) => ({ src: `/images/archive/${n}.jpg` }));

  // jumlah kolom ikut lebar layar
  const getCols = () => (window.innerWidth < 650 ? 2 : window.innerWidth < 1000 ? 3 : 4);
  const [cols, setCols] = useState(getCols);
  useEffect(() => {
    const onResize = () => setCols(getCols());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  // masonry rapi: tiap karya masuk ke kolom yang paling pendek, urutan baca tetap kiri ke kanan
  const columns = Array.from({ length: cols }, () => []);
  const heights = new Array(cols).fill(0);
  items.forEach((it, i) => {
    const c = heights.indexOf(Math.min(...heights));
    columns[c].push([it, i]);
    heights[c] += it[4] / it[3] + 0.05;
  });

  return (
    <section className="section archive" id="archive">
      <div className="section-heading">
        <p className="eyebrow">03 / {en ? "VISUAL ARCHIVE" : "ARSIP VISUAL"}</p>
        <h2>{en ? "Visual " : "Arsip "}<span>{en ? "Archive." : "Visual."}</span></h2>
        <p className="archive-intro">
          {en ? "A glimpse of the illustrations, comics, and designs I've made. Click any piece to see it larger."
              : "Sekilas ilustrasi, komik, dan desain yang pernah aku buat. Klik karya mana pun untuk melihatnya lebih besar."}
        </p>
      </div>

      <div className="archive-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {columns.map((col, c) => (
          <div className="archive-col" key={c}>
        {col.map(([[name, catEn, catId, w, h], i]) => (
          <motion.button key={name} type="button" className="archive-item" onClick={() => setIndex(i)}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
            aria-label={`${en ? catEn : catId} ${i + 1}`}>
            <img src={`/images/archive/${name}-thumb.jpg`} alt={en ? catEn : catId} width={w} height={h} loading="lazy" />
            <span className="archive-tag">{en ? catEn : catId}</span>
          </motion.button>
        ))}
          </div>
        ))}
      </div>

      <div className="archive-actions">
        {!showAll && archive.length > FIRST && (
          <button type="button" className="btn secondary-btn" onClick={() => setShowAll(true)}>
            {en ? `Show all ${archive.length} works` : `Lihat semua ${archive.length} karya`}
          </button>
        )}
        <Link to="/projects" className="btn primary-btn">{en ? "View All Projects" : "Lihat Semua Proyek"} ↗</Link>
      </div>

      <Lightbox images={images} index={index} setIndex={setIndex} title={en ? "Visual Archive" : "Arsip Visual"} />
    </section>
  );
}
