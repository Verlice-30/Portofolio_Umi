import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ROOT } from "../folders.js";
import { useLang } from "../i18n.jsx";

const clean = (s) => s.replace(/,/g, " &");

export default function VisualArchive() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <section className="section archive" id="archive">
      <div className="section-heading">
        <p className="eyebrow">04 / {en ? "PORTFOLIO" : "PORTOFOLIO"}</p>
        <h2>{en ? "Browse the " : "Lihat "}<span>{en ? "Portfolio." : "Portofolio."}</span></h2>
        <p className="archive-intro">
          {en ? "Pick a folder to open the portfolio directly."
              : "Pilih folder untuk langsung membuka portofolionya."}
        </p>
      </div>

      <div className="porto-grid">
        {ROOT.map((f, i) => (
          <motion.div key={f.slug} className="porto-tag" style={{ "--r": `${[-2.2, 1.4, -1][i % 3]}deg` }} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: i * 0.08 }}>
            <Link to={`/projects/${f.slug}`} className="porto-card">
              <span className="porto-eye" aria-hidden="true" />
              <span className="porto-no">0{i + 1}</span>
              <h3>{clean(f.name)}</h3>
              <ul>
                {f.kids.map((k) => <li key={k.slug}>{clean(k.name)}</li>)}
              </ul>
              <span className="porto-go">{en ? "Open folder" : "Buka folder"} ↗</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="archive-actions">
        <Link to="/projects" className="btn primary-btn">{en ? "View All Projects" : "Lihat Semua Proyek"} ↗</Link>
      </div>
    </section>
  );
}
