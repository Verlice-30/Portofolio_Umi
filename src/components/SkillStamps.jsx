import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "../i18n.jsx";

// Keahlian digantung di tali merah seperti foto, bentuknya kertas perangko
// (tepi bergerigi, tekstur beludru merah dari file yang dikirim Umi).
// Talinya canvas sendiri: membentang sampai ujung layar, bergoyang (gelombang) saat dilewati
// laba-laba kecil, dan ada laba-laba lain yang sedang menenun jaring di tepinya.

const ROT = [-2.2, 1.6, -1.2, 2.4];
const DELAY = [0, 0.9, 0.35, 1.3];

function useCols() {
  const get = () => (typeof window !== "undefined" && window.innerWidth > 900 ? 4 : 2);
  const [cols, setCols] = useState(get);
  useEffect(() => {
    const f = () => setCols(get());
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return cols;
}

export default function SkillStamps({ skills }) {
  const n = useCols();
  const groups = [];
  for (let i = 0; i < skills.length; i += n) groups.push(skills.slice(i, i + n));
  return (
    <div className="stamp-row">
      {groups.map((items, g) => (
        <RopeLine key={`${n}-${g}`} items={items} n={n} start={g * n} line={g} />
      ))}
    </div>
  );
}

function RopeLine({ items, n, start, line }) {
  const { t } = useLang();
  const box = useRef(null), cv = useRef(null);
  useEffect(() => simulate(box.current, cv.current, n, line), [n, line]);
  return (
    <div className="stamp-line" ref={box} style={{ "--cols": n }}>
      <canvas className="stamp-rope" ref={cv} aria-hidden="true" />
      {items.map(([title, desc], j) => {
        const i = start + j;
        return (
          <div className="stamp-cell" key={title}>
            <motion.div className="stamp-hang"
              initial={{ opacity: 0, y: -40 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ type: "spring", stiffness: 90, damping: 9, delay: i * 0.12 }}>
              <div className="stamp-slide">
                <div className="stamp-swing" style={{ "--r": `${ROT[i % 4]}deg`, animationDelay: `${DELAY[i % 4]}s` }}>
                  <span className="stamp-pin" aria-hidden="true" />
                  <div className="stamp" style={{ "--bx": `${(i * 37) % 100}%`, "--by": `${(i * 53) % 100}%` }}>
                    <div className="stamp-frame">
                      <div className="stamp-top">
                        <span className="stamp-no">0{i + 1}</span>
                        <span className="stamp-tag">{t({ en: "EXPERTISE", id: "KEAHLIAN" })}</span>
                      </div>
                      <h3>{title}</h3>
                      <p>{t(desc)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- simulasi tali + laba-laba kecil ---------------- */
function simulate(box, cv, cols, line) {
  if (!box || !cv) return;
  const cx = cv.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const Y0 = 14, SAG = 34, HC = 170;
  let W = 0, N = 0, dx = 14, DPR = 1, left = 0;
  let rest = [], u = [], v = [], y = [];
  let pins = [], slides = [], walkers = [], builders = [];
  let raf = 0, running = false, prev = 0, alive = true;

  const ropeY = x => { const f = Math.max(0, Math.min(N - 1.001, x / dx)), i = f | 0, a = f - i; return y[i] * (1 - a) + y[i + 1] * a; };
  const slope = x => (ropeY(x + 5) - ropeY(x - 5)) / 10;

  function build() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const r = box.getBoundingClientRect();
    W = document.documentElement.clientWidth; left = r.left;
    cv.style.left = `${-left}px`; cv.style.width = `${W}px`; cv.style.height = `${HC}px`;
    cv.width = W * DPR; cv.height = HC * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    N = Math.ceil(W / 14) + 1; dx = W / (N - 1);
    rest = []; u = new Array(N).fill(0); v = new Array(N).fill(0); y = [];
    for (let i = 0; i < N; i++) { const f = i / (N - 1); rest.push(Y0 + 4 * SAG * f * (1 - f)); y.push(rest[i]); }
    slides = [...box.querySelectorAll(".stamp-slide")];
    pins = [...box.querySelectorAll(".stamp-cell")].map(c => { const q = c.getBoundingClientRect(); return q.left + q.width / 2 - left; });
    const rightMargin = W - (r.left + r.width), leftMargin = r.left;
    const sc = [0.8, 1, 0.65, 0.9, 0.75];
    const nw = cols === 4 ? 3 : 2;
    walkers = [];
    for (let k = 0; k < nw; k++) walkers.push({ x: W * (0.12 + 0.3 * k + 0.1 * Math.random()), dir: (k + line) % 2 ? 1 : -1,
      speed: 26 + Math.random() * 22, k: 2.7 * sc[(k + line * 2) % 5], phase: Math.random() * 6, pause: 0, next: 2 + Math.random() * 4 });
    builders = [];
    const sides = cols === 4 ? ["L", "R"] : [line % 2 === 0 ? "R" : "L"];
    for (const sd of sides) {
      const m = sd === "L" ? leftMargin : rightMargin, wd = Math.max(15, Math.min(58, m * 0.44));
      const ax = Math.max(m / 2, wd + 3);          // di HP margin sempit: jaring boleh sedikit terselip di bawah kartu
      builders.push(makeWeb(sd === "L" ? ax : W - ax, wd, sd === "L" ? 0 : 7));
    }
    layoutSlides();
  }

  function layoutSlides() { slides.forEach((el, i) => { el.style.transform = `translateY(${(ropeY(pins[i]) + 4).toFixed(2)}px)`; }); }

  /* ----- jaring kecil yang ditenun (menggantung dari tali) ----- */
  function makeWeb(ax, wd, offset) {
    const K = 6, d = wd * 1.45, R = 5, rings = [.2, .38, .56, .74, .93];
    // titik pada koordinat relatif: (px, py) di mana py diukur dari tinggi tali di ax (frame bawah) — ujung kiri/kanan menempel ke tali
    const E = k => { const th = Math.PI * k / K; return { x: ax + wd * Math.cos(th), s: Math.sin(th), top: k === 0 || k === K }; };
    const P = (k, f) => {          // titik di jari-jari k pada pecahan f dari hub ke bingkai
      const e = E(k), hub = { x: ax, yy: d * .42 };
      const ex = e.x, ey = e.top ? ropeY(e.x) : ropeY(ax) + d * e.s;
      const hy = ropeY(ax) + hub.yy;
      return { x: hub.x + (ex - hub.x) * f, y: hy + (ey - hy) * f };
    };
    const segs = [];
    const add = (a, b, dur, draw = true) => segs.push({ a, b, dur, draw });
    for (let k = 0; k < K; k++) add(() => P(k, 1), () => P(k + 1, 1), .5);                       // bingkai lengkung
    for (let k = 0; k <= K; k++) { add(() => P(k, 0), () => P(k, 1), .5); }                       // jari-jari
    for (const f of rings) for (let k = 0; k < K; k++) add(() => P(k, f), () => P(k + 1, f), .3);  // spiral
    // sisipkan perjalanan tanpa menggambar
    const seq = [];
    for (const s of segs) {
      const last = seq[seq.length - 1];
      if (last) { const a = last.b(), b = s.a(); if (Math.hypot(a.x - b.x, a.y - b.y) > 2) seq.push({ a: last.b, b: s.a, dur: .22, draw: false }); }
      seq.push(s);
    }
    return { ax, wd, d, seq, T: -offset * .9 - 0.5, total: seq.reduce((q, s) => q + s.dur, 0), hold: 6, fade: 2 };
  }
  function webState(w) {
    let acc = 0;
    const done = [];
    for (let i = 0; i < w.seq.length; i++) {
      const s = w.seq[i];
      if (w.T >= acc + s.dur) { if (s.draw) done.push([s, 1]); acc += s.dur; continue; }
      const p = Math.max(0, (w.T - acc) / s.dur);
      return { done, cur: [s, p], tip: lerp(s.a(), s.b(), ease(p)) };
    }
    const end = w.seq[w.seq.length - 1]; return { done, cur: null, tip: { x: w.ax, y: ropeY(w.ax) + w.d * .42 }, finished: true };
  }
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const ease = t => t * t * (3 - 2 * t);

  function drawWeb(w, now) {
    if (w.T < 0) return;
    const st = webState(w);
    let alpha = 1;
    if (st.finished) { const q = w.T - w.total; if (q > w.hold) alpha = Math.max(0, 1 - (q - w.hold) / w.fade); }
    cx.save(); cx.lineCap = "round"; cx.globalAlpha = alpha;
    cx.strokeStyle = "rgba(238,238,248,.72)"; cx.lineWidth = .9; cx.shadowColor = "rgba(255,255,255,.35)"; cx.shadowBlur = 2;
    const seg = (s, p) => {
      const a = s.a(), b = s.b(), e = lerp(a, b, p);
      cx.beginPath(); cx.moveTo(a.x, a.y);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, hub = { x: w.ax, y: ropeY(w.ax) + w.d * .42 };
      const sag = s.curve ? 0 : 0.06;
      cx.quadraticCurveTo(mx + (hub.x - mx) * sag, my + (hub.y - my) * sag + 1.5, e.x, e.y); cx.stroke();
    };
    for (const [s] of st.done) seg(s, 1);
    if (st.cur && st.cur[0].draw) seg(st.cur[0], ease(st.cur[1]));
    cx.restore();
    // laba-laba penenun
    const ang = st.cur ? Math.atan2(st.cur[0].b().y - st.cur[0].a().y, st.cur[0].b().x - st.cur[0].a().x) : Math.PI / 2;
    cx.save(); cx.globalAlpha = alpha;
    drawMini(st.tip.x, st.tip.y, ang, 2.6, now / 90, !st.finished);
    cx.restore();
  }

  /* ----- laba-laba kecil (tampak atas, menghadap +x) ----- */
  function drawMini(x, y, ang, k, ph, moving) {
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.scale(k, k);
    const DX = [2.5, 1.3, -1.2, -2.6], BX = [1, .4, -.4, -1.1];
    cx.lineCap = "round"; cx.lineJoin = "round";
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const sw = moving ? Math.sin(ph + i * 1.6 + (side > 0 ? Math.PI : 0)) : 0;
      const lift = moving ? Math.max(0, sw) : 0;
      const fx = BX[i] + DX[i] + sw * 1.0, fy = side * (5.4 + lift * .8);
      const kx = BX[i] + DX[i] * .35 + sw * .4, ky = side * (3.1 + lift * .6);
      cx.beginPath(); cx.moveTo(BX[i], side * .9); cx.lineTo(kx, ky); cx.lineTo(fx, fy);
      cx.strokeStyle = "rgba(210,210,222,.55)"; cx.lineWidth = .62; cx.stroke();
      cx.strokeStyle = "#101012"; cx.lineWidth = .42; cx.stroke();
    }
    const g = cx.createRadialGradient(-3.6, -1, .2, -3.2, 0, 3.6);
    g.addColorStop(0, "#6a6a72"); g.addColorStop(.35, "#18181b"); g.addColorStop(1, "#020202");
    cx.fillStyle = g; cx.beginPath(); cx.ellipse(-3.2, 0, 3.1, 2.6, 0, 0, 7); cx.fill();
    cx.strokeStyle = "rgba(255,255,255,.22)"; cx.lineWidth = .18; cx.stroke();
    cx.fillStyle = "#d3161d"; cx.shadowColor = "#ff2a2a"; cx.shadowBlur = 2;
    cx.beginPath(); cx.ellipse(-3.2, 0, 2.1, .65, 0, 0, 7); cx.fill(); cx.shadowBlur = 0;
    const h = cx.createRadialGradient(.4, -.4, .1, .6, 0, 1.7);
    h.addColorStop(0, "#6a6a72"); h.addColorStop(.4, "#151517"); h.addColorStop(1, "#020202");
    cx.fillStyle = h; cx.beginPath(); cx.ellipse(.6, 0, 1.7, 1.4, 0, 0, 7); cx.fill();
    cx.restore();
  }

  /* ----- fisika tali: gelombang teredam + gaya dari laba-laba ----- */
  const C = 460, KS = 6, DMP = 2.0;
  function stepRope(dt, now) {
    const f = new Array(N).fill(0);
    for (const w of walkers) {
      const jx = w.x / dx, F = 520 * (1 + .9 * Math.sin(w.phase * 2));
      for (let j = Math.floor(jx) - 3; j <= Math.floor(jx) + 4; j++) { if (j < 1 || j > N - 2) continue; const q = Math.exp(-((j - jx) ** 2) / 1.8); f[j] += F * q / 3.2; }
    }
    const sub = 3, h = dt / sub;
    for (let s = 0; s < sub; s++) {
      for (let i = 1; i < N - 1; i++) {
        const a = C * (u[i - 1] + u[i + 1] - 2 * u[i]) - KS * u[i] - DMP * v[i] + f[i];
        v[i] += a * h;
      }
      for (let i = 1; i < N - 1; i++) u[i] += v[i] * h;
    }
    for (let i = 0; i < N; i++) y[i] = rest[i] + u[i];
  }

  function drawRope() {
    cx.save(); cx.lineCap = "round"; cx.lineJoin = "round";
    cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = 4; cx.shadowOffsetY = 3;
    const path = () => {
      cx.beginPath(); cx.moveTo(0, y[0]);
      for (let i = 1; i < N - 1; i++) cx.quadraticCurveTo(i * dx, y[i], (i + .5) * dx, (y[i] + y[i + 1]) / 2);
      cx.lineTo((N - 1) * dx, y[N - 1]);
    };
    cx.strokeStyle = "#e5262e"; cx.lineWidth = 2.6; path(); cx.stroke();
    cx.shadowColor = "transparent"; cx.setLineDash([1.6, 3.2]); cx.strokeStyle = "rgba(0,0,0,.38)"; path(); cx.stroke();
    cx.restore();
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(.033, (now - prev) / 1000); prev = now;
    for (const w of walkers) {
      if (w.pause > 0) w.pause -= dt;
      else {
        w.x += w.dir * w.speed * dt; w.phase += dt * 9;
        w.next -= dt; if (w.next <= 0) { w.pause = .6 + Math.random() * 1.2; w.next = 3 + Math.random() * 5; }
        if (w.x < 10) { w.x = 10; w.dir = 1; } else if (w.x > W - 10) { w.x = W - 10; w.dir = -1; }
      }
    }
    for (const b of builders) { b.T += dt; if (b.T > b.total + b.hold + b.fade) b.T = -1.2; }
    stepRope(dt, now);
    layoutSlides();
    cx.clearRect(0, 0, W, HC);
    for (const b of builders) drawWeb(b, now);
    drawRope();
    for (const w of walkers) {
      const sl = slope(w.x), ang = Math.atan2(sl, 1) + (w.dir < 0 ? Math.PI : 0), k = w.k;
      const yy = ropeY(w.x) - 2.1 * k * Math.cos(Math.atan(sl));
      drawMini(w.x, yy, ang, k, w.pause > 0 ? 0 : w.phase, w.pause <= 0);
    }
    raf = requestAnimationFrame(frame);
  }
  const start = () => { if (running || reduce) return; running = true; prev = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  build();
  if (reduce) {            // tanpa gerak: tali + jaring jadi saja
    for (const b of builders) { b.T = b.total; }
    cx.clearRect(0, 0, W, HC); for (const b of builders) drawWeb(b, 0); drawRope();
  }
  const io = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? start() : stop())); }, { rootMargin: "120px" });
  io.observe(box);
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (alive) build(); }, 200); };
  window.addEventListener("resize", onResize);
  return () => { alive = false; stop(); io.disconnect(); clearTimeout(rt); window.removeEventListener("resize", onResize); };
}
