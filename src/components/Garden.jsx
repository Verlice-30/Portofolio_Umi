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
// gelembung & kerlip cahaya putih yang menyebar ke segala arah
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => {
        const ang = rnd(i, 1) * Math.PI * 2, dist = 70 + rnd(i, 2) * 150;
        return (
          <i key={i} className={i % 5 === 0 ? "spark" : ""} style={{
            left: `${3 + rnd(i, 3) * 94}%`, top: `${6 + rnd(i, 4) * 88}%`,
            animationDelay: `${-rnd(i, 5) * 14}s`, animationDuration: `${9 + rnd(i, 6) * 9}s`,
            "--sz": `${(i % 5 === 0 ? 14 : 8) + rnd(i, 7) * 26}px`,
            "--dx": `${Math.cos(ang) * dist}px`, "--dy": `${Math.sin(ang) * dist}px`,
          }} />
        );
      })}
    </div>
  );
}

const BEES = [
  { dir: "r", y: 16, dur: 34, delay: 0, bob: 6.5, amp: 46, w: 62 },
  { dir: "l", y: 48, dur: 42, delay: -14, bob: 7.5, amp: 60, w: 54 },
  { dir: "r", y: 70, dur: 48, delay: -30, bob: 8.5, amp: 40, w: 58 },
  { dir: "l", y: 30, dur: 52, delay: -38, bob: 6, amp: 52, w: 48 },
];
export function Bees() {
  return (
    <div className="bees" aria-hidden="true">
      {BEES.map((b, i) => (
        <div key={i} className={`bee-path bee-${b.dir}`} style={{ top: `${b.y}vh`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
          <div className="bee-bob" style={{ animationDuration: `${b.bob}s`, "--amp": `${b.amp}px` }}>
            <div className="bee-flip">
              <div className="bee-unit" style={{ width: b.w }}>
                <img src="/images/bee-body.webp" alt="" />
                <img src="/images/bee-wing.webp" alt="" className="bee-wing" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
