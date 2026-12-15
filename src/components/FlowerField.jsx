import { motion, useScroll, useVelocity, useSpring, useTransform, useReducedMotion } from "framer-motion";

// bunga terpisah: berputar terus, dan bergeser mengikuti DAYA scroll (bukan posisi scroll):
// scroll ke bawah -> bunga naik, scroll ke atas -> bunga turun, lalu kembali pelan saat berhenti.
const FLOWERS = [
  { k: "sun", l: "0.71%", t: "41.16%", w: "16.85%", d: 1.5, s: 24, r: 1 },
  { k: "sun", l: "82.41%", t: "30.13%", w: "16.85%", d: 1.2, s: 28, r: -1 },
  { k: "daisy", l: "67.18%", t: "52.55%", w: "14.74%", d: 0.9, s: 30, r: 1 },
  { k: "sun", l: "16.15%", t: "67.34%", w: "23.16%", d: 1.7, s: 26, r: -1 },
  { k: "sun", l: "55.46%", t: "66.0%", w: "23.16%", d: 1.9, s: 22, r: 1 },
  { k: "daisy", l: "17.91%", t: "63.04%", w: "7.02%", d: 1.1, s: 18, r: 1 },
  { k: "daisy", l: "50.33%", t: "70.21%", w: "7.02%", d: 1.3, s: 20, r: -1 },
  { k: "daisy", l: "32.86%", t: "81.96%", w: "9.83%", d: 1.6, s: 24, r: -1 },
  { k: "daisy", l: "45.91%", t: "85.73%", w: "7.02%", d: 1.4, s: 16, r: 1 },
];

function Flower({ f, vel, calm }) {
  const range = calm ? 0 : f.d * 70;
  const y = useTransform(vel, [-3000, 0, 3000], [range, 0, -range]);
  const x = useTransform(vel, [-3000, 0, 3000], [-range * 0.18 * f.r, 0, range * 0.18 * f.r]);
  return (
    <motion.div className="sf-wrap" style={{ left: f.l, top: f.t, width: f.w, x, y }}>
      <img src={f.k === "sun" ? "/images/sf-sun.webp" : "/images/sf-daisy.webp"} alt="" aria-hidden="true" className="sf-fl"
        style={{ "--spin": `${f.s}s`, "--dir": f.r > 0 ? "normal" : "reverse", "--bob": `${4.5 + (f.s % 5)}s`, animationDelay: `${-(f.s * 1.7) % f.s}s, ${-(f.s % 4)}s` }} />
    </motion.div>
  );
}

export default function FlowerField() {
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { stiffness: 55, damping: 14, mass: 0.9 });
  const calm = useReducedMotion();
  return FLOWERS.map((f, i) => <Flower key={i} f={f} vel={vel} calm={calm} />);
}
