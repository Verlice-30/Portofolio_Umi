import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { PTS, COLS, ROWS } from "../flowerData.js";

// satu "x" per sel grid
const crosses = [];
for (let i = 0; i < PTS.length; i += 2) {
  const c = PTS[i], r = PTS[i + 1];
  crosses.push(`M${c + 0.18} ${r + 0.18}L${c + 0.82} ${r + 0.82}M${c + 0.82} ${r + 0.18}L${c + 0.18} ${r + 0.82}`);
}

const BLINK_MS = 200;     // durasi 1 kedipan
const MAX_BLINKS = 5;     // banyak kedip per cross: acak 1 s/d 5
const REVEAL_S = 2.4;     // lama bunga "tumbuh" dari bawah

export default function PixelFlower() {
  const groupRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(groupRef.current.children);
    let timer;

    const tick = () => {
      if (!document.hidden) {
        const el = nodes[Math.floor(Math.random() * nodes.length)];
        const times = 1 + Math.floor(Math.random() * MAX_BLINKS);
        el.animate(
          [{ opacity: 1 }, { opacity: 0.05 }, { opacity: 1 }],
          { duration: BLINK_MS, iterations: times }
        );
      }
      // jeda acak antar cross yang berkedip -> kelap-kelipnya bergantian
      timer = setTimeout(tick, 120 + Math.random() * 280);
    };

    timer = setTimeout(tick, REVEAL_S * 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="pixel-flower" aria-hidden="true">
      <motion.div
        className="pixel-flower-inner"
        initial={{ clipPath: "inset(100% 0 0 0)" }}
        animate={{ clipPath: "inset(0% 0 0 0)" }}
        transition={{ duration: REVEAL_S, ease: [0.45, 0, 0.2, 1], delay: 0.3 }}
      >
        <svg viewBox={`0 0 ${COLS} ${ROWS}`} fill="none" stroke="currentColor"
          strokeWidth="0.16" strokeLinecap="round">
          <g ref={groupRef}>
            {crosses.map((d, i) => <path key={i} d={d} />)}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}
