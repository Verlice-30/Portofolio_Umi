import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "../i18n.jsx";

// Keahlian digantung di tali merah seperti foto, bentuknya kertas perangko
// (tepi bergerigi, tekstur beludru merah dari file yang dikirim Umi).

const Y0 = 14;      // tinggi tali di ujung (px)
const SAG = 22;     // seberapa turun tali di tengah (px)
const EXT = 0.05;   // tali melebar sedikit ke sela antar kartu (pecahan lebar kartu)
const ROT = [-2.2, 1.6, -1.2, 2.4];
const DELAY = [0, 0.9, 0.35, 1.3];

const yAt = x => Y0 + 4 * SAG * x * (1 - x);

function useCols() {
  const get = () => (typeof window !== "undefined" && window.innerWidth > 900 ? 4 : 2);
  const [cols, setCols] = useState(get);
  useEffect(() => {
    const f = () => setCols(get());
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return cols;
}

// Potongan tali untuk satu kartu: bagian dari parabola yang sama dengan tetangganya.
function stringPath(i, n) {
  const k = i % n;
  const e = EXT / n;
  const x0 = k / n - e, x1 = (k + 1) / n + e;
  const y0 = yAt(x0), y1 = yAt(x1);
  const cy = y0 + 4 * SAG * (1 - 2 * x0) * (x1 - x0) / 2;
  return `M0 ${y0.toFixed(2)} Q50 ${cy.toFixed(2)} 100 ${y1.toFixed(2)}`;
}

export default function SkillStamps({ skills }) {
  const { t } = useLang();
  const n = useCols();
  return (
    <div className="stamp-row" style={{ "--cols": n }}>
      {skills.map(([title, desc], i) => {
        const k = i % n;
        const yc = yAt((k + 0.5) / n);
        return (
          <div className="stamp-cell" key={title}>
            <svg className="stamp-string" style={{ left: `${-EXT * 100}%`, width: `${100 + EXT * 200}%` }}
              viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
              <path d={stringPath(i, n)} className="rope" />
              <path d={stringPath(i, n)} className="rope-twist" />
            </svg>
            <motion.div className="stamp-hang" style={{ marginTop: yc + 4 }}
              initial={{ opacity: 0, y: -40 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ type: "spring", stiffness: 90, damping: 9, delay: i * 0.12 }}>
              <div className="stamp-swing" style={{ "--r": `${ROT[i % 4]}deg`, animationDelay: `${DELAY[i % 4]}s` }}>
                <span className="stamp-pin" aria-hidden="true" />
                <div className="stamp" style={{ "--bx": `${(i * 37) % 100}%`, "--by": `${(i * 53) % 100}%` }}>
                  <div className="stamp-frame">
                    <div className="stamp-top">
                      <span className="stamp-no">0{i + 1}</span>
                      <span className="stamp-tag">{t({ en: "EXPERTISE", id: "KEAHLIAN" })}</span>
                    </div>
                    <h3>{title}</h3>
                    <p>{t(desc)}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
