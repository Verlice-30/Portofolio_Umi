import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { projects, categories } from "../data.js";
import PixelFlower from "../components/PixelFlower.jsx";
import { useLang, useProjectText } from "../i18n.jsx";

export default function Projects() {
  const [cat, setCat] = useState("all");
  const { lang, t } = useLang();
  const tp = useProjectText();
  const en = lang === "en";
  const list = cat === "all" ? projects : projects.filter((p) => p.cat === cat);
  const indexInCat = (p) => projects.filter((x) => x.cat === p.cat).indexOf(p) + 1;

  return (
    <main className="project-page">
      <PixelFlower />
      <section className="project-hero">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="eyebrow">{en ? "MY CREATIVE ARCHIVE" : "ARSIP KREATIF SAYA"} / 2020 — 2026</p>
          <h1>{en ? "Selected" : "Karya"}<br /><span>{en ? "Works." : "Pilihan."}</span></h1>
          <p>{en ? "A collection of my creative works, experiments, illustrations, and designs." : "Kumpulan karya kreatif, eksperimen, ilustrasi, dan desain saya."}</p>
          <Link to="/" className="back-link">{en ? "← Back to Main Website" : "← Kembali ke Halaman Utama"}</Link>
        </motion.div>
      </section>

      <section className="project-gallery">
        <div className="category-header">
          <div>
            <p className="eyebrow">{en ? "EXPLORE MY WORKS" : "JELAJAHI KARYA SAYA"}</p>
            <h2>{en ? "Project " : "Kategori "}<span>{en ? "Categories." : "Proyek."}</span></h2>
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={list.length} className="project-count"
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}>
              {list.length} {en ? (list.length === 1 ? "PROJECT" : "PROJECTS") : "PROYEK"}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="category-tabs">
          {categories.map(([key, label]) => (
            <motion.button key={key} whileTap={{ scale: 0.95 }}
              className={`category-btn ${cat === key ? "active" : ""}`}
              onClick={() => setCat(key)}>
              {t(label)}
            </motion.button>
          ))}
        </div>

        <motion.div layout className="project-gallery-grid">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.div key={p.id} layout
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }}>
                <Link to={`/projects/${p.id}`} className="gallery-card">
                  <div className="gallery-image">
                    <img src={`/images/${p.cover}`} alt={p.title} />
                    <span className="gallery-overlay">{String(indexInCat(p)).padStart(2, "0")} / {tp(p.label)}</span>
                  </div>
                  <div className="gallery-info">
                    <p>{tp(p.tag)}</p>
                    <h3>{tp(p.title)}</h3>
                    <span>{tp(p.sub)}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {list.length === 0 && (
          <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              style={{ display: "inline-block" }}>✳</motion.span>
            <h3>{en ? "Coming Soon." : "Segera Hadir."}</h3>
            <p>{en ? "Works for this category will be added soon." : "Karya untuk kategori ini akan segera ditambahkan."}</p>
          </motion.div>
        )}
      </section>
    </main>
  );
}
