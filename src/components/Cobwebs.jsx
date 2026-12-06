import { useMemo } from "react";

// Sarang laba-laba di sudut atas (digambar prosedural, tipis, tanpa gambar bitmap)
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function buildWeb(seed, R, spokes, rings) {
  const r = rnd(seed);
  const angs = Array.from({ length: spokes }, (_, i) => (i / (spokes - 1)) * (Math.PI / 2) + (r() - 0.5) * 0.07);
  const len = angs.map(() => R * (0.78 + r() * 0.22));
  const pt = (i, f) => [Math.cos(angs[i]) * len[i] * f, Math.sin(angs[i]) * len[i] * f];
  const spokesD = angs.map((_, i) => { const [x, y] = pt(i, 1); return `M0 0L${x.toFixed(1)} ${y.toFixed(1)}`; });
  const ringsD = [], dew = [];
  for (let k = 1; k <= rings; k++) {
    const f = (k / rings) ** 1.15 * (0.96 + r() * 0.04);
    for (let i = 0; i < angs.length - 1; i++) {
      if (r() < 0.07 * k / rings) continue;                      // sedikit benang putus
      const [x1, y1] = pt(i, f), [x2, y2] = pt(i + 1, f);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, pull = 0.2 + r() * 0.1;   // melengkung ke dalam
      ringsD.push(`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${(mx * (1 - pull)).toFixed(1)} ${(my * (1 - pull)).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
      if (r() < 0.07) dew.push([mx * (1 - pull * 0.5), my * (1 - pull * 0.5), 0.9 + r() * 1.1]);
    }
  }
  // benang liar yang menjuntai
  const strays = Array.from({ length: 3 }, () => { const i = Math.floor(r() * angs.length), [x, y] = pt(i, 1);
    const dx = (r() - 0.3) * 40, dy = 28 + r() * 60; return `M${x.toFixed(1)} ${y.toFixed(1)}Q${(x + dx * 0.4).toFixed(1)} ${(y + dy * 0.5).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`; });
  return { spokesD: spokesD.join(""), ringsD: ringsD.join(""), strays: strays.join(""), dew, R };
}

function Web({ w, id, side }) {
  const flip = side === "right";
  return (
    <svg className={`cobweb cobweb-${side}`} width={w.R + 70} height={w.R + 70} viewBox={`-2 -2 ${w.R + 70} ${w.R + 70}`} aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <defs>
        <radialGradient id={`cwf-${id}`} cx="0" cy="0" r={w.R} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".62" />
          <stop offset=".65" stopColor="#fff" stopOpacity=".3" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`cwg-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      <g stroke="#e5262e" strokeOpacity=".28" strokeWidth="2.4" fill="none" filter={`url(#cwg-${id})`}>
        <path d={w.spokesD} /><path d={w.ringsD} />
      </g>
      <g stroke={`url(#cwf-${id})`} strokeWidth=".8" fill="none" strokeLinecap="round">
        <path d={w.spokesD} /><path d={w.ringsD} /><path d={w.strays} strokeOpacity=".55" />
      </g>
      <g fill="#fff" fillOpacity=".55">{w.dew.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
    </svg>
  );
}

export default function Cobwebs() {
  const left = useMemo(() => buildWeb(7, 250, 8, 9), []);
  const right = useMemo(() => buildWeb(19, 210, 7, 8), []);
  return (
    <div className="cobwebs" aria-hidden="true">
      <Web w={left} id="l" side="left" />
      <Web w={right} id="r" side="right" />
    </div>
  );
}
