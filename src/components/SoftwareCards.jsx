import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useLang } from "../i18n.jsx";

// Software yang dipakai Umi (dari CV). Logo aplikasi = file yang dikirim Umi sendiri (public/images/software); glyph hanya cadangan.
// glyph = simbol di tengah kartu, from/to = warna gradasi.
const TOOLS = [
  { name: "Adobe Illustrator", logo: "/images/software/illustrator.png", use: { en: "Vector & logo design", id: "Vektor & desain logo" }, glyph: "pen", from: "#ff9a00", to: "#e5262e" },
  { name: "Adobe Photoshop", logo: "/images/software/photoshop.png", use: { en: "Photo editing & compositing", id: "Edit & olah foto" }, glyph: "layers", from: "#22b8ff", to: "#2a4bff" },
  { name: "Clip Studio Paint", logo: "/images/software/clipstudio.png", use: { en: "Comics & lineart", id: "Komik & lineart" }, glyph: "frames", from: "#ffffff", to: "#9aa0a6" },
  { name: "Procreate", logo: "/images/software/procreate.png", use: { en: "Digital painting", id: "Lukis digital" }, glyph: "brush", from: "#ff5fd2", to: "#7a2cff" },
  { name: "ibis Paint", logo: "/images/software/ibispaint.png", use: { en: "Mobile illustration", id: "Ilustrasi di HP" }, glyph: "drop", from: "#2be0c8", to: "#1b7fff" },
  { name: "Adobe Lightroom", logo: "/images/software/lightroom.png", use: { en: "Color grading", id: "Koreksi warna foto" }, glyph: "sliders", from: "#5ad1ff", to: "#0a62c9" },
  { name: "Canva", logo: "/images/software/canva.png", use: { en: "Layouts & social media", id: "Layout & media sosial" }, glyph: "grid", from: "#3ee0e6", to: "#8a3cff" },
  { name: "CapCut", logo: "/images/software/capcut.png", use: { en: "Video editing", id: "Edit video" }, glyph: "play", from: "#ff3b3b", to: "#7a0f14" },
];

function Glyph({ type }) {
  const s = { fill: "none", stroke: "#0a0a0a", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (type) {
    case "pen": return <g {...s}><path d="M50 22 L68 52 L50 80 L32 52 Z" /><circle cx="50" cy="52" r="5" fill="#0a0a0a" /><path d="M50 80 V90" /></g>;
    case "layers": return <g {...s}><path d="M50 26 L80 42 L50 58 L20 42 Z" /><path d="M20 55 L50 71 L80 55" /><path d="M20 67 L50 83 L80 67" /></g>;
    case "frames": return <g {...s}><rect x="22" y="24" width="56" height="52" rx="3" /><path d="M22 48 H78 M48 24 V48 M58 48 V76" /></g>;
    case "brush": return <g {...s}><path d="M70 24 L44 56" /><path d="M44 56 C30 56 30 70 26 78 C40 78 52 72 50 62 Z" fill="#0a0a0a" /></g>;
    case "drop": return <g {...s}><path d="M50 22 C64 42 72 52 72 62 A22 22 0 0 1 28 62 C28 52 36 42 50 22 Z" /><path d="M40 64 A10 10 0 0 0 50 74" /></g>;
    case "sliders": return <g {...s}><path d="M24 34 H76 M24 52 H76 M24 70 H76" /><circle cx="40" cy="34" r="6" fill="#0a0a0a" /><circle cx="62" cy="52" r="6" fill="#0a0a0a" /><circle cx="46" cy="70" r="6" fill="#0a0a0a" /></g>;
    case "grid": return <g {...s}><rect x="24" y="24" width="22" height="22" rx="4" /><rect x="54" y="24" width="22" height="22" rx="11" /><rect x="24" y="54" width="22" height="22" rx="11" /><rect x="54" y="54" width="22" height="22" rx="4" /></g>;
    default: return <g {...s}><circle cx="50" cy="50" r="27" /><path d="M44 38 L62 50 L44 62 Z" fill="#0a0a0a" /></g>;
  }
}

// Gambar kartu: lingkaran gradasi dengan pola kristik (motif khas porto Umi) + simbol
function CardArt({ tool, i }) {
  const id = `sw-${i}`;
  const stitches = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const x = 14 + c * 9, y = 14 + r * 9, dx = x - 50, dy = y - 50;
    if (dx * dx + dy * dy < 40 * 40 && (r + c + i) % 3 === 0)
      stitches.push(<path key={`${r}-${c}`} d={`M${x - 2.4} ${y - 2.4} L${x + 2.4} ${y + 2.4} M${x + 2.4} ${y - 2.4} L${x - 2.4} ${y + 2.4}`} />);
  }
  return (
    <svg viewBox="0 0 100 100" className="sw-art" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tool.from} /><stop offset="1" stopColor={tool.to} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="42" fill={`url(#${id})`} />
      <g stroke="rgba(255,255,255,.55)" strokeWidth="1.1" strokeLinecap="round">{stitches}</g>
      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" strokeDasharray="2 3" />
      <Glyph type={tool.glyph} />
    </svg>
  );
}

function Card({ tool, i, progress }) {
  const { t } = useLang();
  const col = i % 4, row = Math.floor(i / 4);
  const baseRot = [-7, 5, -4, 6][col] * (row ? -1 : 1);
  const lift = [60, 20, 70, 35][col];
  // saat di-scroll: kartu naik dengan kecepatan beda-beda & kemiringannya berubah
  const y = useTransform(progress, [0, 1], [lift + 40, -lift]);
  const rotate = useTransform(progress, [0, 0.5, 1], [baseRot * 1.6, baseRot, baseRot * -0.4]);
  return (
    <motion.div className="sw-card" style={{ y, rotate, "--from": tool.from, "--to": tool.to }}>
      <div className="sw-top">{tool.logo ? <img className="sw-logo" src={tool.logo} alt="" loading="lazy" /> : <CardArt tool={tool} i={i} />}</div>
      <div className="sw-label">
        <h3>{tool.name}</h3>
        <p>{t(tool.use)}</p>
      </div>
    </motion.div>
  );
}

export default function SoftwareCards() {
  const { lang } = useLang();
  const en = lang === "en";
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.4 });

  return (
    <section className="section software" id="software" ref={ref}>
      <div className="section-heading sw-heading">
        <p className="eyebrow">03 / {en ? "MY TOOLKIT" : "PERALATAN KERJA"}</p>
        <h2>{en ? "Software " : "Software yang "}<span>{en ? "I Use." : "Aku Pakai."}</span></h2>
        <p className="sw-intro">{en
          ? "The apps I rely on every day, from the first sketch to the final file."
          : "Aplikasi yang aku pakai sehari-hari, dari sketsa pertama sampai file akhir."}</p>
      </div>
      <div className="sw-grid">
        {TOOLS.map((tool, i) => <Card key={tool.name} tool={tool} i={i} progress={progress} />)}
      </div>
    </section>
  );
}
