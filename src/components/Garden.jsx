import { useId } from "react";

// Bunga lily (pink-putih, benang sari) dan bunga matahari. Murni dekorasi.
export function Lily({ size = 110, tone = 0, className = "", style }) {
  const id = useId().replace(/:/g, "");
  const [a, b] = [["#fff4f8", "#f27aa8"], ["#ffffff", "#ff9ec0"], ["#fff0f6", "#d96aa0"]][tone % 3];
  const petal = "M0 2 C-13 -12 -11 -36 0 -47 C11 -36 13 -12 0 2Z";
  return (
    <svg className={`flower lily ${className}`} style={style} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={b} /><stop offset=".55" stopColor={a} /><stop offset="1" stopColor="#fff" /></linearGradient>
      </defs>
      <g className="flower-spin">
        {[30, 90, 150, 210, 270, 330].map((r) => <path key={r} d={petal} fill={`url(#${id})`} opacity=".9" transform={`rotate(${r}) scale(.92)`} stroke={b} strokeWidth=".5" strokeOpacity=".5" />)}
        {[0, 60, 120, 180, 240, 300].map((r) => (
          <g key={r} transform={`rotate(${r})`}>
            <path d={petal} fill={`url(#${id})`} stroke={b} strokeWidth=".6" strokeOpacity=".6" />
            <path d="M0 -6 L0 -34" stroke={b} strokeWidth="1" strokeLinecap="round" opacity=".55" />
            <circle cx="-3" cy="-18" r=".9" fill={b} opacity=".7" /><circle cx="3" cy="-24" r=".9" fill={b} opacity=".7" /><circle cx="-2.5" cy="-29" r=".8" fill={b} opacity=".7" />
          </g>
        ))}
        {[15, 75, 135, 195, 255, 315].map((r) => (
          <g key={r} transform={`rotate(${r})`}><path d="M0 0 L0 -17" stroke="#e0a458" strokeWidth="1" /><ellipse cx="0" cy="-19" rx="1.9" ry="3.2" fill="#b5651d" /></g>
        ))}
        <circle r="2.6" fill="#c9d98a" />
      </g>
    </svg>
  );
}

export function Sunflower({ size = 100, className = "", style }) {
  const outer = Array.from({ length: 16 }, (_, i) => (360 / 16) * i);
  return (
    <svg className={`flower sunflower ${className}`} style={style} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      <g className="flower-spin">
        {outer.map((r) => <ellipse key={r} cx="0" cy="-33" rx="6" ry="15" fill="#ffc21a" transform={`rotate(${r})`} />)}
        {outer.map((r) => <ellipse key={"i" + r} cx="0" cy="-27" rx="5.2" ry="12" fill="#ffd84d" transform={`rotate(${r + 11.25})`} />)}
        <circle r="17" fill="#6b3d1e" />
        <circle r="17" fill="none" stroke="#4a2810" strokeWidth="2" opacity=".6" />
        {Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, rr = 3 + (i * 0.62) % 12; return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} r="1.1" fill="#a06a3c" opacity=".85" />; })}
      </g>
    </svg>
  );
}

export function Sparkle({ size = 22, className = "", style }) {
  return (
    <svg className={`sparkle ${className}`} style={style} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true">
      <path d="M0 -9 Q1 -1 9 0 Q1 1 0 9 Q-1 1 -9 0 Q-1 -1 0 -9Z" fill="#ffd1e3" />
    </svg>
  );
}

// jenis: l = lily, s = bunga matahari
const HERO = [
  { k: "l", s: 170, l: "-3%", t: "4%", tone: 0, d: 0 }, { k: "s", s: 84, l: "40%", t: "3%", d: 1.2 }, { k: "l", s: 90, l: "5%", t: "72%", tone: 1, d: .6 },
  { k: "l", s: 150, l: "90%", t: "58%", tone: 2, d: 1.8 }, { k: "s", s: 70, l: "86%", t: "10%", d: .3 }, { k: "l", s: 70, l: "55%", t: "84%", tone: 1, d: 2.4 },
  { k: "s", s: 62, l: "24%", t: "86%", d: 1.5 },
];

export default function Garden({ className = "" }) {
  return (
    <div className={`garden ${className}`} aria-hidden="true">
      {HERO.map((f, i) => {
        const st = { left: f.l, top: f.t, animationDelay: `${f.d}s` };
        return f.k === "l" ? <Lily key={i} size={f.s} tone={f.tone} className="garden-flower" style={st} /> : <Sunflower key={i} size={f.s} className="garden-flower" style={st} />;
      })}
      <Sparkle className="sp1" /><Sparkle className="sp2" size={16} /><Sparkle className="sp3" size={26} />
    </div>
  );
}

// kelopak jatuh pelan
export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-(i * 1.7) % 14}s`, animationDuration: `${12 + (i % 5) * 2}s`, "--sz": `${10 + (i % 4) * 4}px`, "--hue": ["#ffc2d6", "#ffd9e4", "#ffe6ee", "#f9b4cc"][i % 4] }} />
      ))}
    </div>
  );
}
