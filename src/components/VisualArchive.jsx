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

      <motion.div className="porto-fan" initial={{ opacity: 0, y: -26 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <defs>
            <pattern id="rope-pat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(58)">
              <rect width="7" height="7" fill="#b3303a" />
              <rect width="3.6" height="7" fill="#e3b4a3" />
              <rect x="3.6" width="1.6" height="7" fill="#8a1c26" />
            </pattern>
            <filter id="rope-soft" x="-30%" y="-5%" width="160%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" result="d" /><feGaussianBlur in="d" stdDeviation=".45" />
            </filter>
          </defs>
        </svg>
        {ROOT.map((f, i) => (
          <div key={f.slug} className="porto-tag" style={{ "--a": `${[35, 0, -35][i % 3]}deg`, "--i": i, "--d": `${i * -0.9}s` }}>
            <Link to={`/projects/${f.slug}`} className="porto-pull">
              <svg className="porto-string" viewBox="0 0 28 171" aria-hidden="true">
                <g filter="url(#rope-soft)" fill="none" strokeLinecap="round">
                  <path d="M14 0 C 5 45, 23 105, 14 171" stroke="rgba(60,8,12,.55)" strokeWidth="9.4" />
                  <path d="M14 0 C 5 45, 23 105, 14 171" stroke="url(#rope-pat)" strokeWidth="7.6" />
                  <path d="M12.6 0 C 3.6 45, 21.6 105, 12.6 171" stroke="rgba(255,255,255,.28)" strokeWidth="1.6" />
                </g>
              </svg>
              <span className="porto-card">
                <span className="porto-eye" aria-hidden="true" />
                <span className="porto-no">0{i + 1}</span>
                <h3>{clean(f.name)}</h3>
                <ul>{f.kids.map((k) => <li key={k.slug}>{clean(k.name)}</li>)}</ul>
                <span className="porto-go">{en ? "Open folder" : "Buka folder"} ↗</span>
              </span>
            </Link>
          </div>
        ))}
        <svg className="porto-knot" viewBox="0 0 80 80" aria-hidden="true">
          <defs>
            <radialGradient id="knot-g" cx="38%" cy="32%" r="70%"><stop offset="0" stopColor="#f3d9c8" /><stop offset=".55" stopColor="#c9363c" /><stop offset="1" stopColor="#6e1119" /></radialGradient>
          </defs>
          <g filter="url(#rope-soft)">
            <path d="M40 40 C 30 52, 20 66, 26 76" stroke="#8d1c25" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M40 40 C 52 52, 62 64, 55 77" stroke="#8d1c25" strokeWidth="5" fill="none" strokeLinecap="round" />
            <ellipse cx="40" cy="40" rx="15" ry="12" fill="url(#knot-g)" />
            <ellipse cx="33" cy="34" rx="9" ry="7" fill="url(#knot-g)" transform="rotate(-24 33 34)" />
            <ellipse cx="47" cy="45" rx="10" ry="6.5" fill="url(#knot-g)" transform="rotate(28 47 45)" />
            <path d="M28 40 Q 40 30 53 41" stroke="#f3d9c8" strokeWidth="1.6" fill="none" strokeDasharray="2 3" opacity=".7" />
            <path d="M30 46 Q 41 53 52 38" stroke="#4d0a10" strokeWidth="1.4" fill="none" opacity=".6" />
          </g>
        </svg>
      </motion.div>

      <div className="archive-actions">
        <Link to="/projects" className="btn primary-btn">{en ? "View All Projects" : "Lihat Semua Proyek"} ↗</Link>
      </div>
    </section>
  );
}
