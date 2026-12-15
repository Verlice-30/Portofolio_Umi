import { motion } from "framer-motion";
import { useLang } from "../i18n.jsx";

const TINTS = ["#fff8e1", "#ffffff", "#fff3c4", "#fffbee"];

// kartu keahlian ala sticky-note: miring-miring imut, di atasnya ada bunga kecil
export default function SkillCards({ skills }) {
  const { t } = useLang();
  return (
    <div className="skill-cards">
      {skills.map(([name, desc], i) => (
        <motion.article key={name} className="skill-card" style={{ "--tint": TINTS[i % 4], "--rot": `${[-2.2, 1.6, -1.2, 2.2][i % 4]}deg` }}
          initial={{ opacity: 0, y: 30, rotate: 0 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }}
          whileHover={{ y: -8, rotate: 0, scale: 1.03 }}>
          <img src="/images/umi-sf-3.webp" alt="" aria-hidden="true" className="skill-flower" />
          <span className="skill-no">0{i + 1}</span>
          <h3>{name}</h3>
          <p>{t(desc)}</p>
        </motion.article>
      ))}
    </div>
  );
}
