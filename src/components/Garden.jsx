// Hiasan taman: bunga-bunga lucu yang bergoyang pelan + kilau kecil. Murni dekorasi (aria-hidden).
const PALETTES = [
  ["#ff8fb8", "#ffe27a"], ["#ffb3c9", "#ffd166"], ["#c9a7ff", "#fff3a3"],
  ["#ffc48a", "#fff7c2"], ["#9fe3d0", "#ffe27a"], ["#ff9bb3", "#fff3a3"],
];

export function Flower({ size = 90, pal = 0, petals = 6, className = "", style }) {
  const [p, c] = PALETTES[pal % PALETTES.length];
  const arr = Array.from({ length: petals }, (_, i) => (360 / petals) * i);
  return (
    <svg className={`flower ${className}`} style={style} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      <g className="flower-spin">
        {arr.map((a) => <ellipse key={a} cx="0" cy="-24" rx="14" ry="22" fill={p} transform={`rotate(${a})`} opacity=".95" />)}
        <circle r="15" fill={c} />
        <circle cx="-4" cy="-4" r="3" fill="#fff" opacity=".7" />
        <circle cx="5" cy="3" r="1.6" fill="#e8a33a" opacity=".6" /><circle cx="-5" cy="6" r="1.4" fill="#e8a33a" opacity=".6" />
        {/* wajah imut */}
        <circle cx="-5" cy="-1" r="1.7" fill="#6b3a4a" /><circle cx="5" cy="-1" r="1.7" fill="#6b3a4a" />
        <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#6b3a4a" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Sparkle({ size = 22, className = "", style }) {
  return (
    <svg className={`sparkle ${className}`} style={style} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
      <path d="M0 -9 Q1 -1 9 0 Q1 1 0 9 Q-1 1 -9 0 Q-1 -1 0 -9Z" fill="#ffd166" />
    </svg>
  );
}

const SETS = {
  hero: [
    { s: 150, l: "-3%", t: "6%", p: 0, d: 0 }, { s: 90, l: "44%", t: "2%", p: 2, d: 1.2 }, { s: 70, l: "6%", t: "70%", p: 4, d: .6 },
    { s: 120, l: "88%", t: "62%", p: 1, d: 1.8 }, { s: 56, l: "52%", t: "82%", p: 3, d: 2.4 }, { s: 64, l: "93%", t: "6%", p: 5, d: .3 },
  ],
  corner: [
    { s: 130, l: "-2%", t: "-10px", p: 0, d: 0 }, { s: 84, l: "14%", t: "40px", p: 3, d: 1 }, { s: 110, l: "92%", t: "-8px", p: 2, d: .5 },
    { s: 60, l: "82%", t: "60px", p: 1, d: 1.6 },
  ],
};

export default function Garden({ variant = "hero", className = "" }) {
  return (
    <div className={`garden garden-${variant} ${className}`} aria-hidden="true">
      {SETS[variant].map((f, i) => (
        <Flower key={i} size={f.s} pal={f.p} petals={i % 3 === 0 ? 8 : i % 3 === 1 ? 6 : 5}
          className="garden-flower" style={{ left: f.l, top: f.t, animationDelay: `${f.d}s` }} />
      ))}
      <Sparkle className="sp1" /><Sparkle className="sp2" size={16} /><Sparkle className="sp3" size={26} />
    </div>
  );
}

// kelopak jatuh pelan di seluruh halaman
export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-(i * 1.7) % 14}s`, animationDuration: `${12 + (i % 5) * 2}s`, "--sz": `${10 + (i % 4) * 4}px`, "--hue": ["#ffb3c9", "#ffd1dc", "#ffe1a8", "#d9c4ff"][i % 4] }} />
      ))}
    </div>
  );
}
