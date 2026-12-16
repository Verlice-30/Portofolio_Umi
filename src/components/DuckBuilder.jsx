import { useEffect, useRef, useState } from "react";

/* Bebek lagi membangun pagar di hamparan semanggi.
   Panggung selebar layar: bebek bersyal masuk dari tepi kiri, tersandung batu & jatuh (palu terlempar,
   lalu diambil lagi), memalu 4 papan dengan sayap ikut bergerak, kena jempol sekali, lalu keluar lewat
   tepi kanan. Induk bebek mengawasi (napas, mematuk, kaget, ikut senang). Semanggi bergoyang ditiup angin.
   Tinggi panggung 130. */
const GY = 122;                         // garis tanah
const TAPS = [0.55, 1.0, 1.45];
const CW = 64, CH = 64, MW = 60.7, MH = 84;
const HING = [41.4, 33.2];              // engsel sayap (px tampilan, dari pojok kiri-atas bebek)
const HOLD = [18.7, -5.3];              // ujung sayap relatif engsel (tempat palu dipegang)
const S_TRIP = 2.7, OFF = 80, EX = 14;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eio = (p) => { p = clamp(p); return -(Math.cos(Math.PI * p) - 1) / 2; };
const lerp = (a, b, p) => a + (b - a) * p;
const rad = (d) => (d * Math.PI) / 180;

/* tata letak & jadwal dihitung dari lebar panggung W */
function plan(W) {
  const SX = Math.min(W - 120, Math.max(330, W * 0.74));
  const PX = [0, 1, 2, 3].map((i) => SX + i * 19);
  const SPOT = PX.map((p) => p - 50);
  const Lw = clamp((SPOT[0] + OFF) / 100, 3.2, 11);          // lama jalan masuk (tanpa jeda jatuh)
  const v = (SPOT[0] + OFF) / Lw;
  const ts = Lw * 0.4;                                        // saat tersandung
  const xts = -OFF + v * ts, rockX = xts + 12, hx = xts + EX + 92;
  const v2 = (SPOT[0] - xts - EX) / (Lw - ts - 0.25);
  const B0 = Lw + S_TRIP;
  const DROP = [0.6, 4.2, 7.8, 11.4].map((d) => B0 + d);
  const tex = DROP[3] + 3.9, vexit = 140;
  const dexit = 0.3 + (W + OFF + 10 - SPOT[3]) / vexit;
  return { vexit, W, SX, PX, SPOT, MX: SX - 130, Lw, v, v2, ts, xts, rockX, hx, B0, DROP, tex, dexit,
           C: tex + dexit + 1.4, pick: ts + S_TRIP + (hx - 27.5 - xts - EX) / v2 + 0.25 };
}

/* semanggi: posisi acak tapi tetap (seeded) menurut lebar layar */
function makeClovers(W) {
  let s = (W * 2654435761) >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const { SX } = plan(W);
  const out = [];
  const step = W < 600 ? 58 : 54;
  for (let x = -10; x < W; x += step * (0.7 + rnd() * 0.6)) {
    const small = rnd() < 0.3, nearFence = x > SX - 12 && x < SX + 84;
    const h = small ? 34 + rnd() * 22 : (nearFence ? 46 : 62) + rnd() * (nearFence ? 14 : 38);
    out.push({ x, h, small, flip: rnd() < 0.5, a: 1.3 + rnd() * 1.8, dur: 3.6 + rnd() * 2, front: false, id: out.length });
  }
  for (let x = 20; x < W; x += (W < 600 ? 120 : 150) * (0.7 + rnd() * 0.6)) {
    if (x > SX - 30 && x < SX + 100) continue;
    out.push({ x, h: 26 + rnd() * 14, small: true, flip: rnd() < 0.5, a: 2 + rnd() * 1.6, dur: 3.2 + rnd() * 1.6, front: true, id: out.length });
  }
  return out;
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
  const [cl, setCl] = useState([]);
  const [rockX, setRockX] = useState(-100);

  useEffect(() => {
    const root = box.current; if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = false, last = 0, clock = 0, lay = plan(1000), ph = 0, lastCx = null, spd = 0;
    const e = el.current;

    const fit = () => {   // bentangkan panggung sampai tepi kiri-kanan layar
      root.style.marginLeft = "0px"; root.style.width = "auto";
      const r = root.getBoundingClientRect();
      const W = document.documentElement.clientWidth;
      root.style.marginLeft = `${-r.left}px`;
      root.style.width = `${W}px`;
      lay = plan(W);
      setCl(makeClovers(W)); setRockX(lay.rockX);
      if (reduce) frame(lay.DROP[3] + 1.6);
    };

    const frame = (tt) => {
      const { vexit, PX, SPOT, DROP, B0, ts, v, v2, xts, hx, tex, dexit, Lw, W, C, pick, MX } = lay;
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
      let cx, hop = 0, rot = 0, lift = 0, shake = 0, tripU = -1, wa = 0, dip = 0, cheer = false;
      if (t < B0) {
        if (t < ts) cx = -OFF + v * t;
        else if (t < ts + S_TRIP) { tripU = t - ts; cx = xts + EX * eio(tripU / 0.7); }
        else { const tau = t - ts - S_TRIP; cx = xts + EX + v2 * (tau < 0.5 ? tau * tau : tau - 0.25); }
      } else {
        cx = SPOT[0];
        for (let i = 1; i < 4; i++) {
          const a = DROP[i] - 1.1, b = DROP[i] - 0.3;
          if (t >= b) cx = SPOT[i];
          else if (t > a && t < b) cx = lerp(SPOT[i - 1], SPOT[i], eio((t - a) / (b - a)));
        }
        const cu = t - DROP[3] - 1.7;
        if (cu > 0 && cu < 1.9) { hop = Math.max(0, Math.sin(cu * 7.5)); cheer = true; }
        const o = t - DROP[2] - 2.0;                       // aduh, kena jempol
        if (o > 0 && o < 0.55) { hop = Math.sin(o / 0.55 * Math.PI) * 0.9; shake = Math.sin(o * 38) * 5 * (1 - o / 0.55); wa = Math.sin(o * 46) * 22 * (1 - o / 0.55); }
        if (t > tex) { const tau = t - tex; cx = SPOT[3] + vexit * (tau < 0.6 ? tau * tau / 1.2 : tau - 0.3); }
      }

      // ---- tersandung batu: tersandung -> jatuh telungkup -> pusing -> bangun ----
      let sq = 1, legOv = null, drop = 0;
      if (tripU >= 0) {
        const u = tripU;
        let thb = 14, thf = -10;
        if (u < 0.2) { const q = eio(u / 0.2); rot = 13 * q; drop = 2 * q; wa = -26 * q; thb = lerp(14, 40, q); thf = lerp(-10, -26, q); }
        else if (u < 0.55) { const q = (u - 0.2) / 0.35, qq = q * q; rot = lerp(13, 26, qq); drop = lerp(2, 9, qq); wa = -26 + Math.sin(u * 34) * 30 + 30 * qq; thb = lerp(40, 72, qq); thf = lerp(-26, 38, qq); }
        else if (u < 0.8) { const q = (u - 0.55) / 0.25; rot = lerp(26, 5, eio(q)); drop = 9 + 3 * q - Math.sin(q * Math.PI) * 3.5; sq = 1 - 0.09 * Math.sin(Math.min(1, q * 1.6) * Math.PI) ; wa = 28 * (1 - q) + 12; thb = 72 - 10 * q; thf = 38 - 8 * q; }
        else if (u < 1.95) { rot = 5 + Math.sin(u * 5) * 0.8; drop = 12 + Math.sin(u * 4) * 0.5; wa = 14 + Math.sin(u * 8) * 6; thb = 62 + Math.sin(u * 7) * 4; thf = 30 + Math.sin(u * 6) * 3; sq = 1 - 0.015 * Math.sin(u * 4); }
        else if (u < 2.6) { const q = (u - 1.95) / 0.65, g = eio(q); rot = lerp(5, 0, g) - Math.sin(Math.min(1, q * 1.2) * Math.PI) * 5; drop = 12 * (1 - g); wa = lerp(14, 0, g) - 20 * Math.sin(q * Math.PI); thb = lerp(62, 14, g); thf = lerp(30, -10, g); }
        else { const q = (u - 2.6) / 0.1; rot = Math.sin(q * Math.PI) * 1.5; }
        lift = -drop; legOv = [thb, thf];
      }

      // ---- kaki: langkah mengalir mengikuti kecepatan ----
      const m = clamp(spd / 22);
      const thB = legOv ? legOv[0] : lerp(14, 30 * Math.sin(ph), m), thF = legOv ? legOv[1] : lerp(-10, 30 * Math.sin(ph + Math.PI), m);
      const liftB = m * Math.max(0, -Math.cos(ph)) * 3.2, liftF = m * Math.max(0, Math.cos(ph)) * 3.2;
      const flail = tripU >= 0.2 && tripU < 0.8 ? Math.sin(tripU * 40) * 14 : 0;
      e.lb.style.transform = `translate3d(0,${-liftB}px,0) rotate(${thB - 48 + flail}deg)`;
      e.lf.style.transform = `translate3d(0,${-liftF}px,0) rotate(${thF + 33 - flail}deg)`;
      const stride = Math.sin(ph * 2) * m;
      const bob = Math.abs(Math.sin(ph)) * 1.5 * m + hop * 7 + lift;
      const tilt = Math.sin(ph) * 2.2 * m;
      if (!cheer && tripU < 0 && Math.abs(wa) < 1) wa = Math.sin(ph) * 3 * m;
      if (cheer) wa = -22 + Math.sin(clock * 17) * 22;
      e.c.style.transform = `translate3d(${cx - CW / 2}px,${GY - CH - bob}px,0) rotate(${tilt + rot + shake + stride * 0.4}deg) scale(${1 + (1 - sq) * 0.5},${sq})`;

      // ---- palu: dipegang di ujung sayap, ikut sayap ----
      let ang = 38, strike = false;
      for (let i = 0; i < 4; i++) for (const k of TAPS) {
        const u = (t - DROP[i] - k) / 0.42;
        if (u >= 0 && u < 1) {
          if (u < 0.62) ang = lerp(38, -28, eio(u / 0.62));
          else { const q = (u - 0.62) / 0.38; ang = q < 0.45 ? lerp(-28, 82, q / 0.45) : lerp(82, 38, eio((q - 0.45) / 0.55)); if (q > 0.38 && q < 0.5) strike = true; }
        }
      }
      let hold = null;
      const tipwa = (tripU < 0 && !cheer) ? wa + (ang - 38) * 0.32 : wa;
      e.w.style.transform = `rotate(${tipwa}deg)`;
      const wr = rad(tipwa), cs = Math.cos(wr), sn = Math.sin(wr);
      const holdX = cx - CW / 2 + HING[0] + HOLD[0] * cs - HOLD[1] * sn;
      const holdY = GY - CH - bob + HING[1] + HOLD[0] * sn + HOLD[1] * cs;
      let hX = holdX, hY = holdY, hA = ang + tipwa * 0.5 + rot * 0.6;
      let hide = cheer;
      if (t < B0 && t >= ts && t < pick) {
        // palu terlempar ke depan, jatuh di tanah sampai diambil lagi
        const fu = t - (ts + 0.2), fl = clamp(fu / 0.85);
        if (fu < 0) { hX = holdX; hY = holdY; }
        else {
          const x0 = xts + 27.5 + 6, y0 = GY - 38;
          hX = lerp(x0, hx, eio(fl) * 0.4 + fl * 0.6); hY = lerp(y0, GY - 5, fl * fl) - Math.sin(fl * Math.PI) * 52;
          hA = lerp(38, 38 + 540 + 62, fl);
          if (fl >= 1) { hX = hx; hY = GY - 5; hA = 100; }
        }
      } else if (t >= pick && t < pick + 0.3) {
        const f = eio((t - pick) / 0.3); hX = lerp(hx, holdX, f); hY = lerp(GY - 5, holdY, f); hA = lerp(100, hA, f);
        dip = Math.sin(f * Math.PI) * 6;
      }
      e.h.style.transform = `translate3d(${hX - 14}px,${hY - 31}px,0) rotate(${hA}deg)`;
      e.h.style.display = hide || t > tex + dexit ? "none" : "block";
      if (dip) e.c.style.transform = `translate3d(${cx - CW / 2}px,${GY - CH - bob + dip}px,0) rotate(${tilt + 8 * Math.sin((t - pick) / 0.3 * Math.PI)}deg)`;

      // ---- bintang pusing & debu ----
      for (let k = 0; k < 2; k++) {
        const on = tripU > 0.9 && tripU < 1.9;
        const th = clock * 6 + k * Math.PI;
        e["st" + k].style.opacity = on ? "1" : "0";
        e["st" + k].style.transform = `translate3d(${cx + 12 + Math.cos(th) * 14 - 6}px,${GY - 50 + Math.sin(th) * 4}px,0)`;
      }
      for (let k = 0; k < 3; k++) {
        const du = tripU - 0.6 - k * 0.04, d = e["d" + k];
        if (tripU >= 0 && du > 0 && du < 0.7) {
          const q = du / 0.7;
          d.style.opacity = String(0.55 * (1 - q));
          d.style.transform = `translate3d(${cx + 16 + (k - 1) * 18 * (0.4 + q) + k * 3}px,${GY - 6 - q * 7 - k * 2}px,0) scale(${0.5 + q * 1.5})`;
        } else d.style.opacity = "0";
      }

      // ---- percikan saat palu kena ----
      const sp = e.s;
      let hit = -1;
      for (let i = 0; i < 4; i++) for (const k of TAPS) { const d = t - DROP[i] - k - 0.42 * 0.62 - 0.42 * 0.38 * 0.45; if (d >= 0 && d < 0.22) hit = i + d; }
      if (hit >= 0) { const i = Math.floor(hit), d = hit - i; sp.style.opacity = String(1 - d / 0.22); sp.style.transform = `translate3d(${PX[i] - 14 + d * 8}px,${GY - 30 - d * 10}px,0) scale(${0.6 + d * 3})`; } else sp.style.opacity = "0";

      // ---- induk: napas, mematuk, kaget, ikut senang ----
      let mRot = Math.sin(clock * 1.3) * 1.1 + (strike ? 2.5 : 0), mHop = 0;
      const mk = clock % 9;
      for (const s0 of [2.2, 2.9]) { const q = (mk - s0) / 0.5; if (q > 0 && q < 1) mRot += 17 * Math.sin(q * Math.PI); }
      if (clock % 14 > 11 && clock % 14 < 11.5) mHop = 5 * Math.sin((clock % 14 - 11) / 0.5 * Math.PI);
      const su = t - (ts + 0.25);
      if (t < B0 && su > 0 && su < 0.5) mHop = 9 * Math.sin(su / 0.5 * Math.PI);
      let alert = 0;
      if (t < B0 && t > ts + 0.3 && t < ts + 2.1) { alert = clamp((t - ts - 0.3) / 0.15) * (1 - clamp((t - ts - 1.8) / 0.3)); mRot += 4.5 * clamp((t - ts - 0.4) / 0.3) * (1 - clamp((t - ts - 1.9) / 0.3)); }
      const h0 = DROP[3] + 1.9, hp = t > h0 && t < h0 + 1.5 ? (t - h0) / 1.5 : -1;
      if (hp >= 0) mHop = Math.abs(Math.sin(hp * Math.PI * 2.5)) * 5 * Math.sin(hp * Math.PI);
      const br = 1 + Math.sin(clock * 2.1) * 0.012;
      e.m.style.transform = `translate3d(${MX - MW / 2}px,${GY - MH - mHop}px,0) rotate(${mRot}deg) scaleY(${br})`;
      e.al.style.opacity = String(alert);
      e.al.style.transform = `translate3d(${MX + 20}px,${GY - MH - 8 - mHop}px,0) scale(${0.5 + alert * 0.5})`;
      if (hp >= 0) { e.heart.style.opacity = String(Math.sin(hp * Math.PI)); e.heart.style.transform = `translate3d(${MX + 28}px,${GY - MH - 6 - hp * 18}px,0) scale(${0.6 + 0.6 * clamp(hp * 3)})`; } else e.heart.style.opacity = "0";
      return cx;
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; clock += dt;
      const cx = frame(clock);
      if (lastCx !== null && dt > 0) {
        const dx = Math.abs(cx - lastCx);
        const s = dx > 150 ? 0 : dx / dt;              // lompatan saat siklus mengulang tidak dihitung
        spd += (s - spd) * Math.min(1, dt * 9);
        ph += (clamp(spd / 46, 0, 3.4) * dt) * 2 * Math.PI;
      }
      lastCx = cx;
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
  const plant = (c) => (
    <img key={(c.front ? "f" : "b") + c.id} className={"dkb-cl" + (c.front ? " front" : "")} alt="" draggable="false"
      src={c.small ? "/images/clover-small.webp" : "/images/clover-big.webp"}
      style={{ left: c.x, height: c.h, "--a": `${c.a}deg`, "--o": c.small ? "40%" : "55%", animationDuration: `${c.dur}s`, animationDelay: `${-(c.x / 260)}s`, scale: c.flip ? "-1 1" : "1 1" }} />
  );
  return (
    <div className="dkb" ref={box} aria-hidden="true">
      <div className="dkb-ground" />
      {cl.filter((c) => !c.front).map(plant)}
      <svg className="dkb-rock" viewBox="0 0 20 12" width="20" height="12" style={{ transform: `translate3d(${rockX - 10}px,${GY - 8}px,0)` }}>
        <path d="M1 11 C1 5 5 1.5 10 1.5 C15 1.5 19 5 19 11Z" fill="#a7a39b" />
        <path d="M3 10 C3.5 6 6 3.5 9 3 C6 5 5.5 7.5 6 10Z" fill="#c9c5bc" />
        <path d="M1 11 H19" stroke="#8a867e" strokeWidth="1.2" />
      </svg>
      <span className="dkb-rail" ref={r("r0")} /><span className="dkb-rail" ref={r("r1")} />
      {[0, 1, 2, 3].map((i) => <span key={i} className="dkb-plank" ref={r("p" + i)}><i /><i /></span>)}
      <div className="dkb-char dkb-m" ref={r("m")} style={{ width: MW, height: MH }}>
        <img src="/images/duck-mother.webp" alt="" draggable="false" />
        <Hat style={{ left: "55%", top: "-9%", width: "46%", transform: "rotate(12deg)" }} />
      </div>
      <div className="dkb-char dkb-c" ref={r("c")} style={{ width: CW, height: CH }}>
        <img ref={r("lb")} src="/images/duck-legb.webp" alt="" draggable="false" style={{ transformOrigin: "26.4% 80%" }} />
        <img ref={r("lf")} src="/images/duck-legf.webp" alt="" draggable="false" style={{ transformOrigin: "35.3% 81.1%" }} />
        <img src="/images/duck-body.webp" alt="" draggable="false" />
        <img ref={r("w")} src="/images/duck-wing.webp" alt="" draggable="false" style={{ transformOrigin: "64.7% 51.9%" }} />
        <Hat style={{ left: "61%", top: "-6%", width: "27%", transform: "rotate(8deg)" }} />
      </div>
      <svg className="dkb-hammer" ref={r("h")} viewBox="0 0 28 34" width="28" height="34">
        <rect x="12.2" y="9" width="3.6" height="24" rx="1.6" fill="#a8672a" stroke="#7a4a1c" strokeWidth=".6" />
        <rect x="3" y="2" width="22" height="9" rx="2" fill="#8d96a3" stroke="#596270" strokeWidth=".8" />
        <rect x="3" y="2" width="22" height="3" rx="1.5" fill="#c4cbd6" opacity=".7" />
      </svg>
      {[0, 1].map((k) => <svg key={k} className="dkb-star" ref={r("st" + k)} viewBox="0 0 24 24" width="12" height="12"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5Z" fill="#ffd45c" stroke="#f0a400" strokeWidth="1.2" /></svg>)}
      {[0, 1, 2].map((k) => <span key={k} className="dkb-dust" ref={r("d" + k)} />)}
      <svg className="dkb-spark" ref={r("s")} viewBox="0 0 24 24" width="14" height="14"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5Z" fill="#ffd45c" stroke="#f0a400" strokeWidth="1" /></svg>
      <svg className="dkb-heart" ref={r("heart")} viewBox="0 0 24 22" width="16" height="14">
        <path d="M12 21 C4 14.5 1 10.5 1 6.8 C1 3.6 3.5 1.5 6.3 1.5 C8.6 1.5 10.7 2.8 12 5 C13.3 2.8 15.4 1.5 17.7 1.5 C20.5 1.5 23 3.6 23 6.8 C23 10.5 20 14.5 12 21Z" fill="#ff9db4" stroke="#e8708f" strokeWidth="1.2" />
      </svg>
      <svg className="dkb-alert" ref={r("al")} viewBox="0 0 12 20" width="10" height="16">
        <rect x="3.5" y="1" width="5" height="12" rx="2.5" fill="#ff6b6b" /><circle cx="6" cy="17" r="2.6" fill="#ff6b6b" />
      </svg>
      {cl.filter((c) => c.front).map(plant)}
    </div>
  );
}
