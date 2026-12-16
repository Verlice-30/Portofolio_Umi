import { useEffect, useRef } from "react";

/* Induk bebek + 4 anak: jalan masuk, berkumpul, induk mencium anak satu-satu, lalu jalan pergi. Satu siklus ~27 dtk. */
const MH = 84, CH = 50;                 // tinggi tampil (px) pada skala 1
const MW = MH * 300 / 415, CW = CH * 170 / 257;
const T = { walk: 5.4, gather: 7.2, kiss0: 9.6, kissLen: 2.7, rest: 1.2, out: 6.4 };
T.kissEnd = T.kiss0 + 4 * T.kissLen;
T.outStart = T.kissEnd + T.rest;
T.total = T.outStart + T.out + 0.6;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const eo = (p) => Math.sin(clamp(p) * Math.PI / 2);
const ei = (p) => 1 - Math.cos(clamp(p) * Math.PI / 2);
const eio = (p) => { p = clamp(p); return -(Math.cos(Math.PI * p) - 1) / 2; };
const lerp = (a, b, p) => a + (b - a) * p;

function layout(W) {
  const s = Math.min(1, W / 430);
  const mx = 165 * s;   // kelompok dekat tepi kiri layar
  return { s, mx };
}

export default function DuckFamily() {
  const box = useRef(null);
  const els = useRef({});

  useEffect(() => {
    const root = box.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0;
    const fit = () => {   // bentangkan panggung sampai tepi kiri-kanan layar
      root.style.marginLeft = "0px"; root.style.width = "auto";
      const r = root.getBoundingClientRect();
      root.style.marginLeft = `${-r.left}px`; root.style.width = `${document.documentElement.clientWidth}px`;
      W = root.clientWidth; H = root.clientHeight;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root.parentElement);
    window.addEventListener("resize", fit);
    let raf = 0, visible = false, t0 = 0, last = 0, clock = 0;

    const put = (el, x, y, rot, flip, w, h, sc = 1) => {   // w,h = ukuran dasar; sc = skala layar
      el.style.transform = `translate3d(${x - w / 2}px,${y - h}px,0) rotate(${rot}deg) scale(${flip * sc},${sc})`;
    };

    const frame = (tt) => {
      const { s, mx } = layout(W);
      const gy = H - 8 * s;                         // garis tanah
      const mw = MW * s, mh = MH * s, cw = CW * s, ch = CH * s;
      const t = tt % T.total;
      const spot = [78, 104, 130, 156].map((d) => mx + d * s);
      const kissX = mx + 42 * s;
      const queue = [1, 2, 3, 4].map((i) => mx - 29 * s * i);
      const startX = -50 * s, outX = -250 * s;

      // ---- induk ----
      let mxp = mx, mMove = 0, mFlip = 1;
      if (t < T.walk) { mxp = lerp(startX, mx, eo(t / T.walk)); mMove = 1 - clamp((t - T.walk * 0.6) / (T.walk * 0.4)); }
      else if (t > T.outStart + 0.6) { const p = (t - T.outStart - 0.6) / (T.out - 1.0); mxp = lerp(mx, outX, ei(p)); mMove = 1; mFlip = -1; }
      else if (t > T.outStart + 0.3) mFlip = -1;
      // condong ke depan saat mencium
      let lean = 0, leanX = 0, heart = null;
      if (t >= T.kiss0 && t < T.kissEnd) {
        const k = Math.floor((t - T.kiss0) / T.kissLen), u = t - T.kiss0 - k * T.kissLen;
        const inn = eio((u - 0.7) / 0.3), out = eio((u - 1.7) / 0.3);
        lean = clamp(inn - out);
        if (u > 1.0 && u < 2.1) heart = { k, p: (u - 1.0) / 1.1 };
      }
      const wob = Math.sin(clock * 2 * Math.PI * 1.9);
      put(els.current.m, mxp, gy - Math.abs(wob) * 2.2 * s * mMove, (wob * 4.5 * mMove + lean * 8), mFlip, MW, MH, s);
      els.current.m.style.zIndex = 2;

      // ---- anak ----
      for (let i = 0; i < 4; i++) {
        let x, y = gy, flip = 1, move = 0;           // flip: -1 = hadap kanan? (sprite asli menghadap kiri)
        const lane = (i % 2 ? 7 : 0) * s;
        const dly = 0.35 * (i + 1);
        const spotX = spot[i];
        if (t < T.gather) {
          // jalan masuk, mengantre di belakang induk
          const p = clamp((t - dly) / (T.walk + 0.4));
          x = lerp(startX, queue[i], eo(p));
          move = 1 - clamp((t - dly - (T.walk + 0.4) * 0.6) / ((T.walk + 0.4) * 0.4));
          flip = -1;
        } else if (t < T.kiss0 - 0.2) {
          // lari ke depan lewat jalur bawah menuju tempat berkumpul
          const a = T.gather + i * 0.3, p = clamp((t - a) / 1.5);
          x = lerp(queue[i], spotX, eio(p));
          y = gy + Math.sin(p * Math.PI) * 6 * s + (i % 2 ? 5 * s : 0) * eio(p);
          move = p > 0 && p < 1 ? 1 : 0;
          flip = p < 0.9 ? -1 : 1;
        } else if (t < T.kissEnd) {
          const k = Math.floor((t - T.kiss0) / T.kissLen), u = t - T.kiss0 - k * T.kissLen;
          const rx = spotX, ry = gy + (i % 2 ? 5 * s : 0);
          x = rx; y = ry; flip = 1;
          if (k === i) {
            if (u < 0.7) { x = lerp(rx, kissX, eio(u / 0.7)); y = lerp(ry, gy, eio(u / 0.7)); move = 1; }
            else if (u < 2.0) { x = kissX; y = gy; }
            else { const p = (u - 2.0) / 0.7; x = lerp(kissX, rx, eio(p)); y = lerp(gy, ry, eio(p)); move = p < 1 ? 1 : 0; flip = p < 0.88 ? -1 : 1; }
          }
        } else if (t < T.outStart + 0.6 + 0.12 * i) {
          x = spotX; y = gy + (i % 2 ? 5 * s : 0); flip = 1;
          const hop = Math.max(0, Math.sin((t - T.kissEnd + i * 0.15) * 7));
          y -= hop * 4 * s * (t < T.kissEnd + 0.8 ? 1 : 0);
        } else {
          const p = clamp((t - T.outStart - 0.6 - 0.12 * i - 0.25 * (i + 1)) / (T.out - 1.0));
          x = lerp(mx, outX, ei(p)) + (spotX - mx); y = gy + (i % 2 ? 5 * s : 0); flip = 1; move = p > 0 ? 1 : 0;
        }
        if (t >= T.gather && t < T.outStart && flip === 1 && x === spotX) { /* diam: hadap induk */ }
        const f = 3.2 + i * 0.25, w = Math.sin(clock * 2 * Math.PI * f + i * 1.3);
        const idle = Math.sin(clock * 2 + i) * 0.8;
        const e = els.current["c" + i];
        put(e, x, y - Math.abs(w) * 2.6 * s * move - (move ? 0 : Math.max(0, idle) * 0.6 * s), w * 7 * move + (move ? 0 : idle), flip, CW, CH, s);
        e.style.zIndex = y > gy + 1 ? 4 : 3;
      }

      // ---- hati ----
      const h = els.current.h;
      if (heart) {
        const hx = kissX + 6 * s, hy = gy - ch + 4 * s - heart.p * 22 * s;
        h.style.opacity = String(Math.sin(heart.p * Math.PI));
        h.style.transform = `translate3d(${hx - 9 * s}px,${hy - 18 * s}px,0) scale(${s * (0.5 + 0.6 * eo(heart.p * 2))})`;
      } else h.style.opacity = "0";
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      t0 += dt; clock += dt;
      frame(t0);
    };

    // posisi diam: sudah berkumpul (untuk reduced-motion)
    if (reduce) frame(T.kiss0 - 0.3);
    else {
      frame(0);
      raf = requestAnimationFrame(tick);
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(root);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("resize", fit); };
  }, []);

  const ref = (k) => (el) => { if (el) els.current[k] = el; };
  return (
    <div className="ducks" ref={box} aria-hidden="true">
      <img ref={ref("m")} className="duck duck-m" src="/images/duck-mother.webp" alt="" width={MW} height={MH} draggable="false" />
      {[0, 1, 2, 3].map((i) => (
        <img key={i} ref={ref("c" + i)} className="duck duck-c" src="/images/duck-chick.webp" alt="" width={CW} height={CH} draggable="false" />
      ))}
      <svg ref={ref("h")} className="duck-heart" viewBox="0 0 24 22" width="18" height="16" style={{ opacity: 0 }}>
        <path d="M12 21 C4 14.5 1 10.5 1 6.8 C1 3.6 3.5 1.5 6.3 1.5 C8.6 1.5 10.7 2.8 12 5 C13.3 2.8 15.4 1.5 17.7 1.5 C20.5 1.5 23 3.6 23 6.8 C23 10.5 20 14.5 12 21Z" fill="#ff9db4" stroke="#e8708f" strokeWidth="1.2" />
        <ellipse cx="7" cy="6" rx="2.6" ry="1.7" fill="#fff" opacity=".6" transform="rotate(-30 7 6)" />
      </svg>
    </div>
  );
}
