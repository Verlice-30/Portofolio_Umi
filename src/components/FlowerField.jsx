import { useEffect, useState } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";

// bunga terpisah: berputar terus + parallax saat scroll (geser x/y, putar, membesar), gaya Elementor motion effects
const FLOWERS = [
  { k: "sun", l: "0.71%", t: "41.16%", w: "16.85%", mx: -170, my: -70, mr: -220, ms: 1.28, s: 24, r: 1 },
  { k: "sun", l: "82.41%", t: "30.13%", w: "16.85%", mx: 190, my: -110, mr: 240, ms: 1.3, s: 28, r: -1 },
  { k: "daisy", l: "67.18%", t: "52.55%", w: "14.74%", mx: 150, my: -120, mr: 160, ms: 1.25, s: 30, r: 1 },
  { k: "sun", l: "16.15%", t: "67.34%", w: "23.16%", mx: -130, my: -190, mr: -260, ms: 1.22, s: 26, r: -1 },
  { k: "sun", l: "55.46%", t: "66.0%", w: "23.16%", mx: 130, my: -230, mr: 300, ms: 1.25, s: 22, r: 1 },
  { k: "daisy", l: "17.91%", t: "63.04%", w: "7.02%", mx: -90, my: -150, mr: 200, ms: 1.4, s: 18, r: 1 },
  { k: "daisy", l: "50.33%", t: "70.21%", w: "7.02%", mx: 70, my: -210, mr: -240, ms: 1.35, s: 20, r: -1 },
  { k: "daisy", l: "32.86%", t: "81.96%", w: "9.83%", mx: -60, my: -260, mr: 180, ms: 1.3, s: 24, r: -1 },
  { k: "daisy", l: "45.91%", t: "85.73%", w: "7.02%", mx: 90, my: -170, mr: -200, ms: 1.4, s: 16, r: 1 },
];

function Flower({ f, p, k }) {
  // p = progres scroll 0..1 (0 = paling atas, 1 = hero sudah keluar layar)
  const x = useTransform(p, [0, 1], [0, f.mx * k]);
  const y = useTransform(p, [0, 1], [0, f.my * k]);
  const rotate = useTransform(p, [0, 1], [0, f.mr]);
  const scale = useTransform(p, [0, 1], [1, 1 + (f.ms - 1) * k]);
  return (
    <motion.div className="sf-wrap" style={{ left: f.l, top: f.t, width: f.w, x, y, rotate, scale }}>
      <img src={f.k === "sun" ? "/images/sf-sun.webp" : "/images/sf-daisy.webp"} alt="" aria-hidden="true" className="sf-fl"
        style={{ "--spin": `${f.s}s`, "--dir": f.r > 0 ? "normal" : "reverse", "--bob": `${4.5 + (f.s % 5)}s`, animationDelay: `${-(f.s * 1.7) % f.s}s, ${-(f.s % 4)}s` }} />
    </motion.div>
  );
}

export default function FlowerField() {
  const { scrollY } = useScroll();
  const calm = useReducedMotion();
  const [k, setK] = useState(1);
  useEffect(() => { setK(window.innerWidth < 700 ? 0.5 : 1); }, []);
  // dihaluskan sedikit supaya terasa lembut; efek berbasis posisi scroll di area hero
  const sm = useSpring(scrollY, { stiffness: 110, damping: 26, mass: 0.6 });
  const dist = typeof window !== "undefined" ? Math.max(500, window.innerHeight * 0.95) : 800;
  const p = useTransform(sm, [0, dist], [0, calm ? 0 : 1]);
  return FLOWERS.map((f, i) => <Flower key={i} f={f} p={p} k={k} />);
}
