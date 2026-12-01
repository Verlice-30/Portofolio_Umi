import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { PTS, COLS, ROWS } from "../flowerData.js";

const TWINKLE_EVERY = 9;   // 1 dari tiap 9 silang boleh berkedip
const BLINK_MS = 200;      // durasi 1 kedipan
const MAX_BLINKS = 5;      // banyak kedip per silang: acak 1–5

// bagi silang: satu path besar (statis) + path satuan (yang bisa berkedip)
let staticD = "";
const twinkleD = [];
for (let i = 0, n = 0; i < PTS.length; i += 2, n++) {
  const c = PTS[i], r = PTS[i + 1];
  const d = `M${c + 0.18} ${r + 0.18}L${c + 0.82} ${r + 0.82}M${c + 0.82} ${r + 0.18}L${c + 0.18} ${r + 0.82}`;
  if (n % TWINKLE_EVERY === 0) twinkleD.push(d); else staticD += d;
}

// 1 lapis bunga: makin ke tepi makin tinggi, makin ke tengah makin rendah
const layer = (count, margin, hMin, hMax, opacity, z) =>
  Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const edge = Math.abs(t - 0.5) * 2;                 // 0 = tengah, 1 = tepi
    const jitter = ((i * 37 + z * 11) % 10) / 10;       // variasi tinggi, tetap (bukan random)
    return {
      x: margin + t * (100 - 2 * margin),               // posisi (% lebar)
      h: hMin + (hMax - hMin) * Math.pow(edge, 1.6) + jitter * 8, // tinggi (% hero)
      flip: (i + z) % 2 ? -1 : 1,
      delay: 0.3 + edge * 1.2 + z * 0.2,                // tumbuh dari tengah ke tepi
      opacity,
    };
  });

const FLOWERS = [
  ...layer(10, 8, 12, 38, 0.45, 0),   // lapis belakang (lebih samar)
  ...layer(11, 3, 15, 40, 1, 1),      // lapis depan
];

export default function PixelField() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(rootRef.current.querySelectorAll(".pf-tw path"));
    let timer;
    const tick = () => {
      if (!document.hidden) {
        const el = nodes[Math.floor(Math.random() * nodes.length)];
        el.animate([{ opacity: 1 }, { opacity: 0.05 }, { opacity: 1 }], {
          duration: BLINK_MS,
          iterations: 1 + Math.floor(Math.random() * MAX_BLINKS),
        });
      }
      timer = setTimeout(tick, 50 + Math.random() * 160);
    };
    timer = setTimeout(tick, 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="pixel-field" ref={rootRef} aria-hidden="true">
      {FLOWERS.map((f, i) => (
        <div key={i} className="pf-flower" style={{ left: `${f.x}%`, height: `${f.h}%`, opacity: f.opacity }}>
          <motion.div
            className="pf-inner"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 1.8, delay: f.delay, ease: [0.45, 0, 0.2, 1] }}
          >
            <svg viewBox={`0 0 ${COLS} ${ROWS}`} fill="none" stroke="currentColor"
              strokeWidth="0.16" strokeLinecap="round"
              style={{ transform: `scaleX(${f.flip})`, transformOrigin: "36% 50%" }}>
              <path d={staticD} />
              <g className="pf-tw">
                {twinkleD.map((d, j) => <path key={j} d={d} />)}
              </g>
            </svg>
          </motion.div>
        </div>
      ))}
    </div>
  );
}
