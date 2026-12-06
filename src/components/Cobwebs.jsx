import { useEffect, useRef } from "react";

/* Sarang laba-laba asli: simulasi benang lentur (verlet) yang bergoyang tertiup angin.
   Digambar di canvas tipis di dalam hero, ikut tergeser saat halaman di-scroll. */

const rnd = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

function buildWorld(w, h) {
  const sc = Math.max(0.5, Math.min(1, w / 1366));
  const ceil = 72;                                   // tepi bawah navbar: benang "tumbuh" dari bawahnya
  const nodes = [], links = [], spokes = [], rings = [], extras = [], strands = [], bridges = [], dews = [];
  const R = rnd(11);
  const node = (x, y, pin = false, wm = 1) => (nodes.push({ x, y, px: x, py: y, pin, wm }), nodes.length - 1);
  const link = (a, b, slack = 1, k = 0.8) => {
    const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
    links.push({ a, b, len: d * slack, k });
  };

  function web(hx, hy, anchors, { n = 9, maxGap = 1.2, gust = 1 } = {}) {
    const hub = node(hx, hy);
    const list = anchors.map(([x, y, pin]) => ({ x, y, pin, ang: Math.atan2(y - hy, x - hx) })).sort((p, q) => p.ang - q.ang);
    const mine = [];
    list.forEach(an => {
      const ids = [hub], len = Math.hypot(an.x - hx, an.y - hy), nx = -(an.y - hy) / len, ny = (an.x - hx) / len;
      for (let m = 1; m <= n; m++) {
        const f = (m / n) ** 1.12, last = m === n, bend = last ? 0 : (R() - 0.5) * 14 * sc * Math.sin(Math.PI * f);
        ids.push(node(hx + (an.x - hx) * f + nx * bend, hy + (an.y - hy) * f + ny * bend, last && an.pin, an.pin ? 1 : 1.5));
      }
      for (let i = 0; i < ids.length - 1; i++) link(ids[i], ids[i + 1], 0.99, 0.85);
      mine.push({ ids, alpha: 0.55 + R() * 0.3 });
    });
    for (let i = 0; i < mine.length - 1; i++) {
      const gap = list[i + 1].ang - list[i].ang; if (gap > maxGap) continue;
      for (let m = 1; m <= n; m++) {
        if (R() < 0.05 + 0.08 * (m / n)) continue;                // beberapa benang putus
        const a = mine[i].ids[m], b = mine[i + 1].ids[m];
        link(a, b, 1.03, 0.6); rings.push({ a, b, hub, pull: 0.16 + R() * 0.14, alpha: 0.32 + 0.3 * (1 - m / n) + R() * 0.12 });
        if (R() < 0.05) dews.push({ a, b, r: 0.8 + R() * 1.0 });
        if (R() < 0.14 && m < n) { const c = mine[i + 1].ids[m + 1]; link(a, c, 1.05, 0.5); extras.push({ a, b: c, alpha: 0.28 }); }
      }
    }
    mine.forEach(s => spokes.push(s));
    return { hub, spokes: mine };
  }

  function strand(from, dx, dy, segs) {                         // benang menjuntai dengan ujung bebas
    const ids = [from]; let p = nodes[from];
    for (let i = 1; i <= segs; i++) ids.push(node(p.x + dx * i / segs + (R() - 0.5) * 3, p.y + dy * i / segs, false, 2.2));
    for (let i = 0; i < ids.length - 1; i++) link(ids[i], ids[i + 1], 1, 0.9);
    strands.push({ ids, alpha: 0.5 });
  }
  function bridge(px, py, to, segs) {                           // tali penghubung panjang, sedikit melorot
    const t = nodes[to], pin = node(px, py, true), ids = [pin];
    for (let i = 1; i < segs; i++) { const f = i / segs; ids.push(node(px + (t.x - px) * f, py + (t.y - py) * f + Math.sin(Math.PI * f) * 14 * sc, false, 1.3)); }
    ids.push(to);
    for (let i = 0; i < ids.length - 1; i++) link(ids[i], ids[i + 1], 1.012, 0.8);
    bridges.push({ ids, alpha: 0.5 });
  }

  // sarang besar kanan atas
  const A = web(w - 150 * sc, ceil + 110 * sc, [
    [w - 430 * sc, ceil, true], [w - 310 * sc, ceil, true], [w - 200 * sc, ceil, true], [w - 90 * sc, ceil, true],
    [w + 6, ceil + 20 * sc, true], [w + 6, ceil + 130 * sc, true], [w + 6, ceil + 250 * sc, true], [w + 6, ceil + 360 * sc, true],
    [w - 340 * sc, ceil + 200 * sc, false], [w - 190 * sc, ceil + 330 * sc, false],
  ], { n: 9, maxGap: 1.25 });
  // sarang kiri atas
  const B = web(34 * sc, ceil + 70 * sc, [
    [-6, ceil + 20 * sc, true], [-6, ceil + 120 * sc, true], [-6, ceil + 230 * sc, true],
    [40 * sc, ceil, true], [130 * sc, ceil, true], [220 * sc, ceil, true], [310 * sc, ceil, true],
    [110 * sc, ceil + 250 * sc, false], [230 * sc, ceil + 175 * sc, false],
  ], { n: 8, maxGap: 1.3 });
  // tali panjang di sepanjang atas, seperti di referensi
  bridge(330 * sc, ceil, A.hub, 16);
  bridge(w * 0.52, ceil, A.spokes[2].ids[3], 12);
  bridge(150 * sc, ceil, B.spokes[4].ids[5], 8);
  // benang menjuntai
  [[A, 5, 4, 10, 80], [A, 3, 6, 14, 110], [A, 7, 5, -6, 70], [B, 2, 5, 6, 85], [B, 5, 6, 12, 60]].forEach(([web, si, m, dx, dy]) =>
    strand(web.spokes[si % web.spokes.length].ids[m], dx * sc, dy * sc, 7));

  return { nodes, links, spokes, rings, extras, strands, bridges, dews, sc };
}

export default function Cobwebs() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, host = cv.parentElement, cx = cv.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, world = null, raf = 0, running = false, t = 0, acc = 0, prev = 0;
    const pointer = { x: -999, y: -999 };

    const build = () => {
      const r = host.getBoundingClientRect(), DPR = Math.min(2, devicePixelRatio || 1);
      W = Math.round(r.width); H = Math.round(Math.min(r.height, 900));
      cv.width = W * DPR; cv.height = H * DPR; cv.style.height = H + "px"; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      world = buildWorld(W, H);
      for (let i = 0; i < 40; i++) step(1 / 60);          // biarkan benang mengendap dulu
      draw();
    };

    const wind = (n, tt) => {
      const gustA = 0.55 + 0.45 * Math.sin(tt * 0.31) * Math.sin(tt * 0.17 + 1.3), x = n.x * 0.006, y = n.y * 0.004;
      return { ax: (Math.sin(tt * 0.9 + x + y) * 0.6 + Math.sin(tt * 2.1 + y * 2) * 0.25 + 0.35) * 520 * gustA,
               ay: (Math.sin(tt * 1.3 + x * 2) * 0.5 + 0.2) * 200 * gustA };
    };
    const step = dt => {
      const { nodes, links, sc } = world; t += dt;
      for (const n of nodes) {
        if (n.pin) continue;
        const vx = (n.x - n.px) * 0.985, vy = (n.y - n.py) * 0.985, w = wind(n, t), still_ = still ? 0 : 1;
        n.px = n.x; n.py = n.y;
        n.x += vx + w.ax * still_ * n.wm * dt * dt;
        n.y += vy + (w.ay * still_ * n.wm + 140) * dt * dt;         // + gravitasi ringan
        const dx = n.x - pointer.x, dy = n.y - pointer.y, d = Math.hypot(dx, dy), rr = 60 * sc;
        if (d < rr && d > 0.1) { const f = (rr - d) / rr * 1.6; n.x += dx / d * f; n.y += dy / d * f; }   // tersenggol laba-laba/kursor
      }
      for (let it = 0; it < 3; it++) for (const l of links) {
        const a = nodes[l.a], b = nodes[l.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4, diff = (d - l.len) / d * l.k;
        const wa = a.pin ? 0 : 1, wb = b.pin ? 0 : 1, ws = wa + wb; if (!ws) continue;
        a.x += dx * diff * wa / ws; a.y += dy * diff * wa / ws; b.x -= dx * diff * wb / ws; b.y -= dy * diff * wb / ws;
      }
    };

    const poly = (ids, alpha, wd) => {
      const p = ids.map(i => world.nodes[i]);
      cx.strokeStyle = `rgba(255,255,255,${alpha})`; cx.lineWidth = wd; cx.beginPath(); cx.moveTo(p[0].x, p[0].y);
      for (let i = 1; i < p.length - 1; i++) cx.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2);
      cx.lineTo(p[p.length - 1].x, p[p.length - 1].y); cx.stroke();
    };
    const draw = () => {
      const { nodes, spokes, rings, extras, strands, bridges, dews, sc } = world, k = W < 700 ? 0.8 : 1;
      cx.clearRect(0, 0, W, H); cx.lineCap = "round";
      for (const s of spokes) poly(s.ids, s.alpha * k, 1.15 * (0.6 + 0.4 * sc));
      for (const b of bridges) poly(b.ids, b.alpha * k, 1.4 * (0.6 + 0.4 * sc));
      for (const s of strands) poly(s.ids, s.alpha * k, 0.9);
      cx.lineWidth = 0.8;
      for (const r of rings) {
        const a = nodes[r.a], b = nodes[r.b], hub = nodes[r.hub], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        cx.strokeStyle = `rgba(255,255,255,${r.alpha * k})`; cx.beginPath(); cx.moveTo(a.x, a.y);
        cx.quadraticCurveTo(mx + (hub.x - mx) * r.pull, my + (hub.y - my) * r.pull, b.x, b.y); cx.stroke();
      }
      cx.lineWidth = 0.6;
      for (const e of extras) { const a = nodes[e.a], b = nodes[e.b]; cx.strokeStyle = `rgba(255,255,255,${e.alpha * k})`; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
      cx.fillStyle = "rgba(255,255,255,.7)";
      for (const d of dews) { const a = nodes[d.a], b = nodes[d.b]; cx.beginPath(); cx.arc((a.x + b.x) / 2, (a.y + b.y) / 2 + 1.5, d.r, 0, 7); cx.fill(); }
    };

    const loop = now => {
      if (!running) return;
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now; acc += dt;
      while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; }
      draw(); raf = requestAnimationFrame(loop);
    };
    const start = () => { if (running || still) return; running = true; prev = performance.now(); raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const onMove = e => { const r = cv.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 200); };
    addEventListener("pointermove", onMove, { passive: true }); addEventListener("resize", onResize);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 }); io.observe(host);
    build(); start();
    return () => { stop(); io.disconnect(); clearTimeout(rt); removeEventListener("pointermove", onMove); removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={ref} className="cobweb-canvas" aria-hidden="true" />;
}
