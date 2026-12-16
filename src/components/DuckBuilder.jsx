import { useEffect, useRef } from "react";

/* Bebek lagi membangun pagar. Panggung selebar layar: bebek bersyal masuk dari tepi kiri, kepleset & jatuh
   (palu terlempar, lalu diambil lagi), memalu 4 papan, kena jempol sekali, lalu keluar lewat tepi kanan.
   Induk bebek mengawasi. Tinggi panggung 130. */
const GY = 122;                         // garis tanah
const TAPS = [0.55, 1.0, 1.45];
const CW = 64, CH = 64, MW = 60.7, MH = 84, PIVX = 27.5, PIVY = 36;   // PIVX/PIVY: ujung sayap tempat palu dipegang
const S_TRIP = 2.0, OFF = 80;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eio = (p) => { p = clamp(p); return -(Math.cos(Math.PI * p) - 1) / 2; };
const lerp = (a, b, p) => a + (b - a) * p;

/* tata letak & jadwal dihitung dari lebar panggung W */
function plan(W) {
  const SX = Math.min(W - 120, Math.max(330, W * 0.74));
  const PX = [0, 1, 2, 3].map((i) => SX + i * 19);
  const SPOT = PX.map((p) => p - 50);
  const Lw = clamp((SPOT[0] + OFF) / 100, 3.2, 11);          // lama jalan masuk (tanpa jeda jatuh)
  const v = (SPOT[0] + OFF) / Lw;
  const ts = Lw * 0.4;                                        // saat kepleset (waktu jalan)
  const tripX = -OFF + v * ts, hx = tripX + 74;
  const B0 = Lw + S_TRIP;
  const DROP = [0.6, 4.2, 7.8, 11.4].map((d) => B0 + d);
  const tex = DROP[3] + 3.9, vexit = 140, dexit = (W + OFF + 10 - SPOT[3]) / vexit;
  return { vexit, W, SX, PX, SPOT, MX: SX - 130, Lw, v, ts, tripX, hx, B0, DROP, tex, dexit, C: tex + dexit + 1.4,
           pick: ts + S_TRIP + (hx - tripX) / v };
}

function Hat({ style }) {
  return (
    <svg className="dkb-hat" viewBox="0 0 100 62" style={style} aria-hidden="true">
      <path d="M6 54 C6 24 30 6 50 6 C70 6 94 24 94 54Z" fill="#ffb703" />
      <path d="M6 54 C6 30 20 14 36 9 C24 20 20 36 22 54Z" fill="#ffd45c" opacity=".75" />
      <rect x="42" y="4" width="16" height="50" rx="3" fill="#f08c00" />
      <rect x="0" y="52" width="100" height="9" rx="4.5" fill="#f08c00" />
    </svg>
  );
}

export default function DuckBuilder() {
  const box = useRef(null);
  const el = useRef({});
  useEffect(() => {
    const root = box.current; if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = false, last = 0, clock = 0, lay = plan(1000);
    const e = el.current;

    const fit = () => {   // bentangkan panggung sampai tepi kiri-kanan layar
      root.style.marginLeft = "0px"; root.style.width = "auto";
      const r = root.getBoundingClientRect();
      const W = document.documentElement.clientWidth;
      root.style.marginLeft = `${-r.left}px`;
      root.style.width = `${W}px`;
      lay = plan(W);
      if (reduce) frame(lay.DROP[3] + 1.6);
    };

    const frame = (tt) => {
      const { vexit, PX, SPOT, DROP, B0, ts, v, tripX, hx, tex, dexit, Lw, W, C, pick, MX } = lay;
      const t = tt % C;
      const fadeT = tex + 0.4;
      // ---- papan & rel ----
      let built = 0;
      for (let i = 0; i < 4; i++) {
        let y = -40, op = 0;
        const p = (t - DROP[i]) / 0.32;
        if (t >= DROP[i]) { const q = clamp(p); y = (1 - q) * -38; op = clamp(p * 2.2); if (q >= 1) y = 0; }
        const fq = clamp((t - fadeT) / 0.7);
        if (t > fadeT) { y = fq * 18; op = 1 - fq; }
        e["p" + i].style.transform = `translate3d(${PX[i] - 8}px,${GY - 46 + y}px,0) rotate(${(i % 2 ? 8 : -8) * fq}deg)`;
        e["p" + i].style.opacity = String(op);
        if (op > 0.5 && t < fadeT) built = i + 1;
      }
      const railW = built ? (PX[built - 1] - PX[0] + 18) : 0;
      const railOp = 1 - clamp((t - fadeT) / 0.7);
      ["r0", "r1"].forEach((k, j) => { e[k].style.width = `${lerp(parseFloat(e[k].dataset.w || 0), railW, 0.25)}px`; e[k].dataset.w = e[k].style.width; e[k].style.opacity = railOp; e[k].style.transform = `translate3d(${PX[0] - 9}px,${GY - (j ? 14 : 34)}px,0)`; });

      // ---- bebek bersyal: posisi ----
      let cx, moving = 0, hop = 0, rot = 0, lift = 0, shake = 0, tripU = -1;
      if (t < B0) {
        const tw = t < ts ? t : t < ts + S_TRIP ? ts : t - S_TRIP;
        cx = -OFF + v * Math.min(tw, Lw);
        moving = 1;
        if (t >= ts && t < ts + S_TRIP) { tripU = t - ts; moving = 0; }
      } else {
        cx = SPOT[0];
        for (let i = 1; i < 4; i++) {
          const a = DROP[i] - 1.1, b = DROP[i] - 0.3;
          if (t >= b) cx = SPOT[i];
          else if (t > a && t < b) { cx = lerp(SPOT[i - 1], SPOT[i], eio((t - a) / (b - a))); moving = 1; }
        }
        if (t > DROP[3] + 1.7 && t < DROP[3] + 3.6) hop = Math.max(0, Math.sin((t - DROP[3] - 1.7) * 7.5));
        const o = t - DROP[2] - 2.0;                       // aduh, kena jempol
        if (o > 0 && o < 0.5) { hop = Math.sin(o / 0.5 * Math.PI); shake = Math.sin(o * 40) * 7; }
        if (t > tex) { cx = SPOT[3] + vexit * (t - tex); moving = cx < W + OFF ? 1 : 0; if (t > tex + dexit) cx = W + OFF + 10; }
      }
      if (tripU >= 0) {                                   // kepleset: jatuh, pusing, bangun
        if (tripU < 0.45) rot = 82 * (tripU / 0.45) ** 2;
        else if (tripU < 1.4) rot = 82 + Math.sin(tripU * 18) * 2;
        else rot = 82 * (1 - eio((tripU - 1.4) / 0.6));
        lift = 26 * Math.sin(rot * Math.PI / 180);
      }
      const w = Math.sin(clock * 2 * Math.PI * 3.2);
      const bob = Math.abs(w) * 2.4 * moving + hop * 7 + lift;
      e.c.style.transform = `translate3d(${cx - CW / 2}px,${GY - CH - bob}px,0) rotate(${w * 6 * moving + rot + shake}deg)`;

      // ---- palu ----
      let ang = 38, strike = false;
      for (let i = 0; i < 4; i++) for (const k of TAPS) {
        const u = (t - DROP[i] - k) / 0.42;
        if (u >= 0 && u < 1) {
          if (u < 0.62) ang = lerp(38, -28, eio(u / 0.62));
          else { const q = (u - 0.62) / 0.38; ang = q < 0.45 ? lerp(-28, 82, q / 0.45) : lerp(82, 38, eio((q - 0.45) / 0.55)); if (q > 0.38 && q < 0.5) strike = true; }
        }
      }
      const hy = GY - PIVY - Math.abs(w) * 2.4 * moving - hop * 7;
      let hX = cx + PIVX, hY = hy, hA = ang;
      let hide = t > DROP[3] + 1.7 && t < DROP[3] + 3.6;
      if (tripU >= 0 || (t < B0 && t >= ts && t < pick)) {
        // palu terlempar ke depan lalu tergeletak di tanah sampai diambil lagi
        const fu = t - ts, fl = clamp(fu / 0.8);
        const x0 = tripX + PIVX, y0 = GY - PIVY;
        hX = lerp(x0, hx, fl); hY = lerp(y0, GY - 5, fl * fl) - Math.sin(fl * Math.PI) * 60;
        hA = lerp(38, 38 + 720 + 62, fl);
      } else if (t >= pick && t < pick + 0.25) {
        const f = eio((t - pick) / 0.25); hX = lerp(hx, cx + PIVX, f); hY = lerp(GY - 5, hy, f); hA = lerp(100, 38, f);
      }
      e.h.style.transform = `translate3d(${hX - 14}px,${hY - 31}px,0) rotate(${hA}deg)`;
      e.h.style.display = hide || t > tex + dexit ? "none" : "block";

      // ---- bintang pusing ----
      for (let k = 0; k < 2; k++) {
        const on = tripU > 0.5 && tripU < 1.5;
        const th = clock * 7 + k * Math.PI;
        e["st" + k].style.opacity = on ? "1" : "0";
        e["st" + k].style.transform = `translate3d(${cx + 34 + Math.cos(th) * 14 - 6}px,${GY - 62 + Math.sin(th) * 4}px,0)`;
      }

      // ---- percikan saat palu kena ----
      const sp = e.s;
      let hit = -1;
      for (let i = 0; i < 4; i++) for (const k of TAPS) { const d = t - DROP[i] - k - 0.42 * 0.62 - 0.42 * 0.38 * 0.45; if (d >= 0 && d < 0.22) hit = i + d; }
      if (hit >= 0) { const i = Math.floor(hit), d = hit - i; sp.style.opacity = String(1 - d / 0.22); sp.style.transform = `translate3d(${PX[i] - 14 + d * 8}px,${GY - 30 - d * 10}px,0) scale(${0.6 + d * 3})`; } else sp.style.opacity = "0";

      // ---- induk ----
      const nod = Math.sin(clock * 1.6) * 1.2 + (strike ? 2.5 : 0);
      e.m.style.transform = `translate3d(${MX - MW / 2}px,${GY - MH}px,0) rotate(${nod}deg)`;
      const h0 = DROP[3] + 1.9, hp = t > h0 && t < h0 + 1.5 ? (t - h0) / 1.5 : -1;
      if (hp >= 0) { e.heart.style.opacity = String(Math.sin(hp * Math.PI)); e.heart.style.transform = `translate3d(${MX + 28}px,${GY - MH - 6 - hp * 18}px,0) scale(${0.6 + 0.6 * clamp(hp * 3)})`; } else e.heart.style.opacity = "0";
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; clock += dt; frame(clock);
    };
    fit();
    if (!reduce) { frame(0); raf = requestAnimationFrame(tick); }
    const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; }, { threshold: 0.05 });
    io.observe(root);
    const ro = new ResizeObserver(fit); ro.observe(document.documentElement);
    window.addEventListener("resize", fit);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("resize", fit); };
  }, []);

  const r = (k) => (n) => { if (n) el.current[k] = n; };
  return (
    <div className="dkb" ref={box} aria-hidden="true">
      <div className="dkb-ground" />
      <span className="dkb-rail" ref={r("r0")} /><span className="dkb-rail" ref={r("r1")} />
      {[0, 1, 2, 3].map((i) => <span key={i} className="dkb-plank" ref={r("p" + i)}><i /><i /></span>)}
      <div className="dkb-char dkb-m" ref={r("m")} style={{ width: MW, height: MH }}>
        <img src="/images/duck-mother.webp" alt="" draggable="false" />
        <Hat style={{ left: "55%", top: "-9%", width: "46%", transform: "rotate(12deg)" }} />
      </div>
      <div className="dkb-char dkb-c" ref={r("c")} style={{ width: CW, height: CH }}>
        <img src="/images/duck-builder.webp" alt="" draggable="false" />
        <Hat style={{ left: "61%", top: "-6%", width: "27%", transform: "rotate(8deg)" }} />
      </div>
      <svg className="dkb-hammer" ref={r("h")} viewBox="0 0 28 34" width="28" height="34">
        <rect x="12.2" y="9" width="3.6" height="24" rx="1.6" fill="#a8672a" stroke="#7a4a1c" strokeWidth=".6" />
        <rect x="3" y="2" width="22" height="9" rx="2" fill="#8d96a3" stroke="#596270" strokeWidth=".8" />
        <rect x="3" y="2" width="22" height="3" rx="1.5" fill="#c4cbd6" opacity=".7" />
      </svg>
      {[0, 1].map((k) => <svg key={k} className="dkb-star" ref={r("st" + k)} viewBox="0 0 24 24" width="12" height="12"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5Z" fill="#ffd45c" stroke="#f0a400" strokeWidth="1.2" /></svg>)}
      <svg className="dkb-spark" ref={r("s")} viewBox="0 0 24 24" width="14" height="14"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5Z" fill="#ffd45c" stroke="#f0a400" strokeWidth="1" /></svg>
      <svg className="dkb-heart" ref={r("heart")} viewBox="0 0 24 22" width="16" height="14">
        <path d="M12 21 C4 14.5 1 10.5 1 6.8 C1 3.6 3.5 1.5 6.3 1.5 C8.6 1.5 10.7 2.8 12 5 C13.3 2.8 15.4 1.5 17.7 1.5 C20.5 1.5 23 3.6 23 6.8 C23 10.5 20 14.5 12 21Z" fill="#ff9db4" stroke="#e8708f" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
