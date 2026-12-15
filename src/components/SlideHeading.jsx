import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "framer-motion";

// Judul bagian: bergeser dari kanan ke kiri mengikuti posisi scroll (konsep sama dengan bunga matahari di hero).
// Teks biasa & aksen emas bergerak dengan jarak beda supaya terasa berlapis.
export default function SlideHeading({ eyebrow, plain, accent }) {
  const ref = useRef(null);
  const calm = useReducedMotion();
  const [k, setK] = useState(1);
  useEffect(() => { const f = () => setK(window.innerWidth < 700 ? 0.45 : 1); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.6 });
  const a = (v) => (calm ? 0 : v * k);
  const x1 = useTransform(p, [0, 0.4, 1], [a(300), 0, a(-60)]);
  const x2 = useTransform(p, [0, 0.4, 1], [a(520), 0, a(-90)]);
  const xe = useTransform(p, [0, 0.4, 1], [a(180), 0, a(-35)]);
  const o = useTransform(p, [0, 0.22, 0.7, 1], [0, 1, 1, 0.35]);
  return (
    <div ref={ref} className="section-heading slide-heading">
      <motion.p className="eyebrow" style={{ x: xe, opacity: o }}>{eyebrow}</motion.p>
      <h2>
        <motion.span className="slide-plain" style={{ x: x1, opacity: o, display: "inline-block" }}>{plain}</motion.span>{" "}
        <motion.span className="slide-accent" style={{ x: x2, opacity: o, display: "inline-block" }}>{accent}</motion.span>
      </h2>
    </div>
  );
}
