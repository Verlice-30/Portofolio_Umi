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

  /* ----- jaring kecil yang ditenun: laba-laba turun dari tali, jaringnya lentur dan ringan ----- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const sstep = t => t * t * (3 - 2 * t);
  const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const BACK = 6.4;                                  // jarak ujung benang (pemintal) ke pusat badan, dalam satuan laba-laba
  const windAt = t => {                               // angin: hembusan pelan yang datang dan pergi
    const gust = .5 + .5 * Math.sin(t / 3100) * Math.sin(t / 1700 + 1);
    return { x: (Math.sin(t / 1100 + .7) * .55 + Math.sin(t / 470) * .2) * (.3 + .9 * gust), y: Math.sin(t / 900 + 2) * .25 * (.3 + gust) };
  };

  function makeWeb(ax, wd, offset) {
    const K = 6, d = wd * 1.45, rings = [.28, .5, .72, .92], sc = clamp(wd / 58, .45, 1);
    const kS = 1.1 + sc * 1.5, speed = wd * 1.7;
    const nodes = {}, list = [];
    const hubRel = d * .42;
    const E = k => { const th = Math.PI * k / K; return { x: ax + wd * Math.cos(th), rel: d * Math.sin(th), top: k === 0 || k === K }; };
    const tgt = (k, f) => {                          // titik "ideal" (tanpa goyangan)
      const e = E(k), r0 = ropeY(ax), ey = e.top ? ropeY(e.x) : r0 + e.rel, hy = r0 + hubRel;
      return { x: ax + (e.x - ax) * f, y: hy + (ey - hy) * f };
    };
    const mk = (k, f, depth, pinned) => { const n = { k, f, depth, pinned, ox: 0, oy: 0, vx: 0, vy: 0, nb: [] }; nodes[k + ":" + f] = n; list.push(n); return n; };
    const hub = mk(-1, 0, hubRel / d, false);
    for (const f of [...rings, 1]) for (let k = 0; k <= K; k++) {
      const e = E(k), rel = e.top ? 0 : e.rel, depth = (hubRel + (rel - hubRel) * f) / d;
      mk(k, f, Math.max(0, depth), f === 1 && (k === 0 || k === K));
    }
    const fAll = [0, ...rings, 1];
    const N = (k, f) => (f === 0 ? hub : nodes[k + ":" + f]);
    for (const n of list) {                          // tetangga: sepanjang cincin dan sepanjang jari-jari
      if (n === hub) { for (let k = 0; k <= K; k++) n.nb.push(N(k, rings[0])); continue; }
      const fi = fAll.indexOf(n.f);
      n.nb.push(N(n.k, fAll[fi - 1]));
      if (fi < fAll.length - 1) n.nb.push(N(n.k, fAll[fi + 1]));
      if (n.k > 0) n.nb.push(N(n.k - 1, n.f));
      if (n.k < K) n.nb.push(N(n.k + 1, n.f));
    }
    const hubPos = () => ({ x: ax + hub.ox + (tgt(0, 0).x - ax), y: tgt(0, 0).y + hub.oy });
    const pos = (k, f) => { if (f === 0) return hubPos(); const n = N(k, f), t = tgt(k, f); return { x: t.x + n.ox, y: t.y + n.oy }; };

    // urutan kerja laba-laba: jari-jari pertama ke tepi, bingkai, jari-jari lain, lalu spiral dari tengah ke luar
    const raw = [];
    const add = (a, b, draw = true, curve = 0) => raw.push({ a, b, draw, curve });
    add(hubPos, () => pos(0, 1));
    for (let k = 0; k < K; k++) add(() => pos(k, 1), () => pos(k + 1, 1));
    add(() => pos(K, 1), hubPos);
    for (let k = 1; k < K; k++) { add(hubPos, () => pos(k, 1)); add(() => pos(k, 1), hubPos, false); }
    let dirn = 1;
    for (const f of rings) {
      const dd = dirn, k0 = dd > 0 ? 0 : K;
      for (let i = 0; i < K; i++) { const k = k0 + dd * i; add(() => pos(k, f), () => pos(k + dd, f), true, .12); }
      dirn = -dirn;
    }
    const seq = [];
    for (const s of raw) {
      const last = seq[seq.length - 1];
      if (last) { const pa = last.b(), pb = s.a(); if (Math.hypot(pa.x - pb.x, pa.y - pb.y) > 2) seq.push({ a: last.b, b: s.a, draw: false, curve: 0, travel: true }); }
      seq.push({ ...s });
    }
    let acc = 0;
    for (const s of seq) {
      const A = s.a(), B = s.b(), len = Math.hypot(B.x - A.x, B.y - A.y);
      s.dur = Math.max(.18, len / (speed * (s.travel ? 1.5 : 1)) * (.85 + Math.random() * .35));
      s.pause = s.travel ? 0 : (Math.random() < .3 ? .25 + Math.random() * .35 : .04 + Math.random() * .1);
      s.t0 = acc; acc += s.dur + s.pause;
    }
    const DROP = 2.2;
    return { ax, wd, d, K, sc, kS, seq, nodes: list, hub, hubPos, pos, tgt, DROP, build: acc,
      REST: 3, CLIMB: 1.4, FADE: 2.5, GAP: 1.2, T: -offset * .9 - .5, ang: Math.PI / 2, ph: 0, lay: 0, last: null, view: null, phase: Math.random() * 1000 };
  }

  function supportEnd(w) { return { x: w.ax, y: ropeY(w.ax) }; }

  function updateWeb(w, dt, now) {
    w.T += dt;
    const cycle = w.DROP + w.build + w.REST + w.CLIMB + w.FADE + w.GAP;
    if (w.T > cycle) { w.T = -.2; for (const n of w.nodes) { n.ox = n.oy = n.vx = n.vy = 0; } w.last = null; w.ang = Math.PI / 2; }
    if (w.T < 0) { w.view = null; return; }
    const t = w.T, A = supportEnd(w), H = w.hubPos(), kS = w.kS;
    let tip, body, ang = w.ang, moving = false, alpha = 1, sup = 1, curIdx = -1, curP = 0, lay = 0;
    if (t < w.DROP) {                                  // 1) turun dari tali menggantung di benang
      const keys = [[0, 0], [.5, .4], [.75, .4], [1.25, .72], [1.5, .72], [2.0, 1], [2.2, 1]];
      let s = 1; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const u = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]); s = keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * sstep(u); break; }
      const sway = Math.sin(t * 3.4) * 2.4 * kS / 2 * (1 - s * .5), endY = A.y + (H.y - BACK * kS - A.y) * s;
      tip = { x: A.x + sway, y: endY }; ang = Math.PI / 2 + Math.cos(t * 3.4) * .08;
      body = { x: tip.x, y: tip.y + BACK * kS };
      moving = Math.abs(s - (w.lastS ?? 0)) > 1e-4 || t < .1; w.lastS = s; lay = 1; sup = (endY - A.y) / Math.max(1, H.y - A.y);
    } else if (t < w.DROP + w.build) {                 // 2) menenun
      const tb = t - w.DROP; let i = 0;
      while (i < w.seq.length - 1 && tb >= w.seq[i].t0 + w.seq[i].dur + w.seq[i].pause) i++;
      const sg = w.seq[i], u = clamp((tb - sg.t0) / sg.dur, 0, 1), p = sstep(u);
      curIdx = i; curP = p;
      const a = sg.a(), b = sg.b(); tip = lerp(a, b, p);
      const dx = b.x - a.x, dy = b.y - a.y;
      if (tb - sg.t0 < sg.dur && Math.hypot(dx, dy) > 1) { ang = w.ang + angDiff(w.ang, Math.atan2(dy, dx)) * Math.min(1, dt * 9); moving = u > 0 && u < 1; }
      lay = sg.draw ? 1 : 0;
      w.layS = (w.layS ?? 1) + (lay - (w.layS ?? 1)) * Math.min(1, dt * 8);
      body = { x: tip.x + Math.cos(ang) * BACK * kS * w.layS, y: tip.y + Math.sin(ang) * BACK * kS * w.layS };
    } else if (t < w.DROP + w.build + w.REST) {         // 3) istirahat di tengah
      tip = { x: H.x, y: H.y }; body = { ...H }; ang = w.ang + angDiff(w.ang, Math.PI / 2) * Math.min(1, dt * 3);
      curIdx = w.seq.length;
    } else if (t < w.DROP + w.build + w.REST + w.CLIMB) { // 4) memanjat benang kembali ke tali
      const u = sstep((t - w.DROP - w.build - w.REST) / w.CLIMB);
      body = lerp(H, { x: A.x, y: A.y + 3 * kS }, u); tip = body; ang = w.ang + angDiff(w.ang, -Math.PI / 2) * Math.min(1, dt * 8); moving = true;
      curIdx = w.seq.length; if (u > .97) body = null;
    } else {                                           // 5) jaring memudar tertiup angin
      curIdx = w.seq.length; body = null; tip = H;
      alpha = clamp(1 - (t - (w.DROP + w.build + w.REST + w.CLIMB)) / w.FADE, 0, 1);
    }
    if (w.last && body) { const d = Math.hypot(body.x - w.last.x, body.y - w.last.y); w.ph += d / kS * 1.25; }
    w.last = body ? { ...body } : w.last;
    w.ang = ang;
    w.view = { tip, body, ang, moving, alpha, sup, curIdx, curP, idle: now / 260 };

    // goyangan: simpul-simpul jaring mengikuti angin dengan pegas, saling tarik dengan tetangganya
    const wd = windAt(now + w.phase), amp = 10 * w.sc, h = Math.min(dt, .03);
    const press = body && curIdx >= 0 ? body : null;
    for (const n of w.nodes) {
      if (n.pinned) continue;
      let tx = wd.x * amp * (.25 + .75 * n.depth), ty = Math.abs(wd.x) * amp * .25 * n.depth + wd.y * amp * .3 * n.depth;
      if (press) { const p = n === w.hub ? H : w.pos(n.k, n.f), dd = (p.x - press.x) ** 2 + (p.y - press.y) ** 2; ty += 3 * w.sc * Math.exp(-dd / (2 * (14 * w.sc) ** 2)); }
      let ax2 = 0, ay2 = 0; for (const m of n.nb) { ax2 += m.ox; ay2 += m.oy; } ax2 = ax2 / n.nb.length - n.ox; ay2 = ay2 / n.nb.length - n.oy;
      n.vx += (16 * (tx - n.ox) - 2.4 * n.vx + 22 * ax2) * h; n.vy += (16 * (ty - n.oy) - 2.4 * n.vy + 22 * ay2) * h;
    }
    for (const n of w.nodes) if (!n.pinned) { n.ox += n.vx * h; n.oy += n.vy * h; }
  }

  function drawWeb(w) {
    const v = w.view; if (!v) return;
    const H = w.hubPos(), A = supportEnd(w);
    cx.save(); cx.lineCap = "round"; cx.globalAlpha = v.alpha;
    cx.strokeStyle = "rgba(236,236,248,.62)"; cx.lineWidth = .75; cx.shadowColor = "rgba(255,255,255,.3)"; cx.shadowBlur = 1.5;
    // benang penopang (tempat laba-laba turun)
    const tipSup = v.sup < 1 && v.tip ? { x: v.tip.x, y: v.tip.y } : H;
    cx.beginPath(); cx.moveTo(A.x, A.y); cx.quadraticCurveTo((A.x + tipSup.x) / 2 + (H.x - A.x) * .0, (A.y + tipSup.y) / 2, tipSup.x, tipSup.y); cx.stroke();
    const seg = (s, p) => {
      const a = s.a(), b = s.b(), e = lerp(a, b, p), hub = H;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, L = Math.hypot(b.x - a.x, b.y - a.y);
      const pull = s.curve * p, sag = (s.curve ? .1 : .05) * L * p;   // melengkung ke tengah + sedikit turun karena berat
      cx.beginPath(); cx.moveTo(a.x, a.y);
      cx.quadraticCurveTo(a.x + (mx - a.x) * p + (hub.x - mx) * pull, a.y + (my - a.y) * p + (hub.y - my) * pull + sag, e.x, e.y); cx.stroke();
    };
    if (v.curIdx >= 0) for (let i = 0; i < Math.min(v.curIdx, w.seq.length); i++) if (w.seq[i].draw) seg(w.seq[i], 1);
    if (v.curIdx >= 0 && v.curIdx < w.seq.length && w.seq[v.curIdx].draw) seg(w.seq[v.curIdx], v.curP);
    cx.restore();
    if (v.body) { cx.save(); cx.globalAlpha = 1; drawMini(v.body.x, v.body.y, v.ang, w.kS, v.moving ? w.ph : v.idle, v.moving); cx.restore(); }
  }

  /* ----- laba-laba kecil (tampak atas, menghadap +x) ----- */
  function drawMini(x, y, ang, k, ph, moving) {
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.scale(k, k);
    const DX = [2.5, 1.3, -1.2, -2.6], BX = [1, .4, -.4, -1.1];
    cx.lineCap = "round"; cx.lineJoin = "round";
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const sw = moving ? Math.sin(ph + i * 1.6 + (side > 0 ? Math.PI : 0)) : Math.sin(ph * .5 + i * 2.1 + side) * .22;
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
    for (const b of builders) updateWeb(b, dt, now);
    stepRope(dt, now);
    layoutSlides();
    cx.clearRect(0, 0, W, HC);
    for (const b of builders) drawWeb(b);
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
    for (const b of builders) { b.T = b.DROP + b.build + .5; updateWeb(b, 0, 0); b.view.body = null; }
    cx.clearRect(0, 0, W, HC); for (const b of builders) drawWeb(b); drawRope();
  }
  const io = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? start() : stop())); }, { rootMargin: "120px" });
  io.observe(box);
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (alive) build(); }, 200); };
  window.addEventListener("resize", onResize);
  return () => { alive = false; stop(); io.disconnect(); clearTimeout(rt); window.removeEventListener("resize", onResize); };
}
