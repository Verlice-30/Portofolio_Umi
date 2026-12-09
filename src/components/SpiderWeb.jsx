import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// Laba-laba interaktif (redback) yang ngikutin kursor dan menenun jaring putih.
// Wilayahnya dibatasi dari hero sampai akhir section About. Tombol Delete = bersihin jaring.
export default function SpiderWeb() {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!document.getElementById("home") || !document.getElementById("about")) return;
    return start(ref.current);
  }, []);
  // lewat portal ke <body>: kalau tidak, transform animasi halaman membuat canvas "fixed" ikut melar setinggi halaman
  return createPortal(<canvas ref={ref} className="spider-web" aria-hidden="true" />, document.body);
}

function start(cv) {

const cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize(){ DPR = Math.min(window.devicePixelRatio||1, 2); W = innerWidth; H = innerHeight;
  cv.width = W*DPR; cv.height = H*DPR; cx.setTransform(DPR,0,0,DPR,0,0); }
addEventListener('resize', resize); resize();
const offs = [() => removeEventListener('resize', resize)];
// wilayah laba-laba: dari hero (#home) sampai akhir section About (#about)
const homeEl = document.getElementById('home'), aboutEl = document.getElementById('about');
const zr = () => ({ l: 0, t: 0, r: W, b: H });   // tanpa batas wilayah: seluruh layar
const inZone = () => true;

const S = () => (W < 700 ? 0.7 : 0.85);   // ±4 cm dari ujung kaki ke ujung kaki           // skala laba-laba
const hr0 = homeEl.getBoundingClientRect(); const pointer = { x: W * 0.55, y: hr0.top + hr0.height * 0.6 };
let lastMove = performance.now();
const onMove = (x, y) => { if (!inZone(x, y)) return; pointer.x = x; pointer.y = y; lastMove = performance.now(); };
const pm = e => onMove(e.clientX, e.clientY), tm = e => { const t = e.touches[0]; if (t) onMove(t.clientX, t.clientY); };
const pd = e => { pm(e); if (e.button > 0 || !inZone(e.clientX, e.clientY)) return; startJump(e.clientX, e.clientY); };
addEventListener('pointermove', pm, { passive: true }); addEventListener('touchmove', tm, { passive: true }); addEventListener('pointerdown', pd, { passive: true });
offs.push(() => { removeEventListener('pointermove', pm); removeEventListener('touchmove', tm); removeEventListener('pointerdown', pd); });

/* ---------- laba-laba ---------- */
const sp = { x: pointer.x, y: pointer.y, vx: 0, vy: 0, ang: -Math.PI/2, sleep: 0, blink: 0 };
// posisi pangkal kaki & posisi kaki saat diam (koordinat badan: x ke depan, y ke samping)
const BASE = [[9,4],[5,6],[1,6],[-3,5]];
const REST = [[64,54],[26,74],[-22,72],[-60,54]];
/* ---------- lompat saat diklik ---------- */
const jump = { t: 1, fx: 0, fy: 0, tx: 0, ty: 0, dur: .4 }; let squash = 0, rings = [];
function startJump(x, y){
  if (jump.t < 1 || (intro && !intro.cut)) return;   // lagi di udara / masih turun dari jaring, abaikan klik
  const s = S(), dx = x - sp.x, dy = y - sp.y, d = Math.hypot(dx, dy);
  if (d < 14) return;
  const dist = Math.min(d, 320 * s);           // lompatan maksimal ±8 cm, sisanya lari
  jump.fx = sp.x; jump.fy = sp.y; jump.tx = sp.x + dx / d * dist; jump.ty = sp.y + dy / d * dist;
  jump.dur = .3 + dist / 1400; jump.t = 0; sp.ang = Math.atan2(dy, dx); sp.sleep = 0; lastMove = performance.now();
}
const legs = [];
for (const side of [-1, 1]) for (let i = 0; i < 4; i++) legs.push({ side, i,
  group: (i + (side > 0 ? 1 : 0)) % 2, foot: { x: sp.x, y: sp.y }, from: null, to: null, t: 1 });
const rot = (px, py, a) => [px*Math.cos(a) - py*Math.sin(a), px*Math.sin(a) + py*Math.cos(a)];
const restWorld = (l, k) => { const s = S(); const [rx, ry] = REST[l.i];
  const [wx, wy] = rot(rx*s*k, ry*s*l.side*k, sp.ang); return { x: sp.x + wx, y: sp.y + wy }; };
legs.forEach(l => { const p = restWorld(l, 1); l.foot = p; });

/* ---------- turun dari atas layar di awal: benang dari tepi atas, tepat di tengah, turun sambil melompat kecil ---------- */
let intro = null;
const HOPS = 6, HOP_T = .30, HOP_GAP = .14, HOP_PER = HOP_T + HOP_GAP;
if (hr0.top > -40) {                              // kalau halaman sudah di-scroll jauh, lewati
  intro = { t: 0, a: { x: W / 2, y: -10 }, Ld: Math.min(H * 0.44, 400), cut: null, alpha: 1, kick: 0, hop: 0 };
  cv.style.zIndex = 3100;                          // tampil di atas tirai merah saat transisi
  sp.x = W / 2; sp.y = -140; sp.ang = Math.PI / 2;
  legs.forEach(l => { const p = restWorld(l, 1); l.foot = p; });
}
const easeOutBack = u => { const c1 = 2.0, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
// panjang benang menurut waktu: enam lompatan kecil dari luar layar sampai tengah, lalu menggantung
function introLen(t, L, s){
  const start = -(58 * s + 50), total = HOPS * HOP_PER;
  if (t < total) {
    const i = Math.floor(t / HOP_PER), u = (t - i * HOP_PER) / HOP_T;
    const a = start + (L - start) * i / HOPS, b = start + (L - start) * (i + 1) / HOPS;
    return u < 1 ? a + (b - a) * easeOutBack(Math.max(0, u)) : b;
  }
  return L + Math.sin((t - total) * 7) * 6 * s * Math.exp(-(t - total) * 1.2);
}
function runIntro(dt, now){
  const s = S();
  if (intro.cut) { intro.cut.t += dt / .8; if (intro.cut.t >= 1) { intro = null; cv.style.zIndex = ''; } return false; }
  intro.t += dt; const t = intro.t, total = HOPS * HOP_PER;
  const len = introLen(t, intro.Ld, s);
  // setiap mendarat dari satu lompatan: badan sedikit mengempis dan benang bergetar
  const hi = Math.floor(t / HOP_PER), ph = t - hi * HOP_PER;
  if (t < total && ph >= HOP_T && intro.hop !== hi + 1) { intro.hop = hi + 1; intro.kick = 1; }
  intro.kick *= Math.exp(-dt * 4);
  squash = (t < total && ph >= HOP_T) ? Math.max(0, 1 - (ph - HOP_T) / .12) : 0;
  const grow = Math.max(0, Math.min(1, (len + 40) / 80));
  const sway = (Math.sin(t * 2.1) * 6 * grow + intro.kick * Math.sin(t * 14) * 6) * s;
  sp.x = intro.a.x + sway; sp.y = intro.a.y + len + 58 * s;
  sp.ang = Math.PI / 2 + (Math.cos(t * 2.1) * .05 * grow + intro.kick * Math.sin(t * 14) * .08);
  sp.vx = 0; sp.vy = 0; sp.sleep = 0; lastMove = now;
  for (const l of legs) { const p = restWorld(l, 1 + .1 * Math.sin(now / 170 + l.i * 1.3 + l.side) + intro.kick * .12); l.foot.x = p.x; l.foot.y = p.y; l.t = 1; l.lift = 0; }
  if (t >= total + 1.0) {                         // lepas benang: jatuh, mendarat, lalu jalan sendiri
    const sn = spinneret();
    intro.cut = { t: 0, e: { x: sn.x, y: sn.y } };
    squash = 1; rings.push({ x: sp.x, y: sp.y, life: 0 }); sp.vy = 130 * s;
    for (const l of legs) { const p = restWorld(l, .9); l.foot.x = p.x; l.foot.y = p.y; }
    return false;
  }
  return true;
}
function drawIntroThread(){
  if (!intro) return;
  let end, a = 1;
  if (!intro.cut) end = spinneret();
  else { const u = intro.cut.t, e = u * u; end = { x: intro.cut.e.x + (intro.a.x - intro.cut.e.x) * e, y: intro.cut.e.y + (intro.a.y - intro.cut.e.y) * e }; a = 1 - u; }
  const mx = (intro.a.x + end.x) / 2 + (intro.cut ? 6 * (1 - a) : 0), my = (intro.a.y + end.y) / 2;
  cx.save(); cx.lineCap = 'round';
  const path = () => { cx.beginPath(); cx.moveTo(intro.a.x, intro.a.y); cx.quadraticCurveTo(mx, my, end.x, end.y); };
  cx.strokeStyle = `rgba(0,0,0,${.55 * a})`; cx.lineWidth = 4; path(); cx.stroke();          // garis gelap di bawahnya biar kelihatan di atas foto
  cx.strokeStyle = `rgba(255,255,255,${.95 * a})`; cx.lineWidth = 1.8; cx.shadowColor = 'rgba(255,255,255,.7)'; cx.shadowBlur = 5; path(); cx.stroke();
  cx.restore();
}

function updateSpider(dt, now){
  const s = S();
  if (intro && runIntro(dt, now)) return;
  if (squash > 0) squash = Math.max(0, squash - dt * 7);
  if (jump.t < 1) {
    jump.t = Math.min(1, jump.t + dt / jump.dur);
    const e = jump.t < .5 ? 2*jump.t*jump.t : 1 - (-2*jump.t+2)**2/2, h = Math.sin(jump.t * Math.PI);
    sp.x = jump.fx + (jump.tx - jump.fx) * e; sp.y = jump.fy + (jump.ty - jump.fy) * e;
    const a = Math.atan2(jump.ty - jump.fy, jump.tx - jump.fx);
    sp.vx = Math.cos(a) * 120 * s; sp.vy = Math.sin(a) * 120 * s; sp.sleep = 0; lastMove = now;
    for (const l of legs) { const p = restWorld(l, 1 + h * .3); l.foot.x = p.x; l.foot.y = p.y; l.t = 1; l.lift = 0; }
    if (jump.t >= 1) { squash = 1; sp.vx *= .2; sp.vy *= .2; rings.push({ x: sp.x, y: sp.y, life: 0 });
      for (const l of legs) { const p = restWorld(l, .9); l.foot.x = p.x; l.foot.y = p.y; } }
    return;
  }
  const idle = (now - lastMove) / 1000;
  const dx = pointer.x - sp.x, dy = pointer.y - sp.y, d = Math.hypot(dx, dy);
  const want = d > 8 ? Math.min(d * 3, 330 * s + d * 0.7, 1500) : 0;   // makin jauh tertinggal, makin cepat mengejar
  const tvx = d > 0 ? dx / d * want : 0, tvy = d > 0 ? dy / d * want : 0;
  const k = 1 - Math.exp(-dt * 7);
  sp.vx += (tvx - sp.vx) * k; sp.vy += (tvy - sp.vy) * k;
  sp.x += sp.vx * dt; sp.y += sp.vy * dt;
  const speed = Math.hypot(sp.vx, sp.vy);
  if (speed > 20) { let target = Math.atan2(sp.vy, sp.vx), diff = target - sp.ang;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff)); sp.ang += diff * Math.min(1, dt * 8); }
  // tidur kalau kursor diam
  const sleepy = idle > 2.6 && speed < 15;
  sp.sleep += ((sleepy ? 1 : 0) - sp.sleep) * Math.min(1, dt * 2.5);
  // kedip dua kali sesaat setelah berhenti
  sp.blink = (idle > 0.35 && idle < 1.25 && ((idle > 0.4 && idle < 0.52) || (idle > 0.8 && idle < 0.92))) ? 1 : 0;

  const fold = 1 - sp.sleep * 0.45;
  const stepDist = 30 * s, lead = 0.2;
  const anyStepping = g => legs.some(l => l.group === g && l.t < 1);
  for (const l of legs) {
    const r = restWorld(l, fold);
    const goal = { x: r.x + sp.vx * lead, y: r.y + sp.vy * lead };
    if (l.t < 1) {
      l.t = Math.min(1, l.t + dt / (speed > 200 ? 0.08 : 0.11));
      const e = l.t < .5 ? 2*l.t*l.t : 1 - (-2*l.t+2)**2/2;
      l.foot.x = l.from.x + (l.to.x - l.from.x) * e; l.foot.y = l.from.y + (l.to.y - l.from.y) * e;
      l.lift = Math.sin(l.t * Math.PI);
    } else {
      l.lift = 0;
      const far = Math.hypot(goal.x - l.foot.x, goal.y - l.foot.y);
      if ((far > stepDist || (sp.sleep > .2 && far > 4)) && (!anyStepping(1 - l.group) || far > stepDist * 2.6)) {
        l.from = { ...l.foot }; l.to = goal; l.t = 0;
      }
    }
  }
}

function seg(x1, y1, x2, y2, w1, w2, col){
  // ruas kaki yang meruncing
  const ang = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(ang), ny = Math.cos(ang);
  cx.fillStyle = col; cx.beginPath();
  cx.moveTo(x1 + nx * w1, y1 + ny * w1); cx.lineTo(x2 + nx * w2, y2 + ny * w2);
  cx.lineTo(x2 - nx * w2, y2 - ny * w2); cx.lineTo(x1 - nx * w1, y1 - ny * w1); cx.closePath(); cx.fill();
}
function spot(x, y, ang, s){ // bintik putih di dekat sendi
  cx.save(); cx.translate(x, y); cx.rotate(ang); cx.fillStyle = 'rgba(255,240,240,.92)';
  cx.beginPath(); cx.ellipse(0, 0, 2.6 * s, 1.1 * s, 0, 0, 7); cx.fill(); cx.restore();
}
function drawLeg(l){
  const s = S(); const [bx, by] = BASE[l.i];
  const [ox, oy] = rot(bx*s, by*s*l.side, sp.ang); const B = { x: sp.x + ox, y: sp.y + oy };
  const F = l.foot; const a = (l.i === 0 || l.i === 3 ? 46 : 40) * s, b = (l.i === 0 || l.i === 3 ? 56 : 48) * s;
  let dx = F.x - B.x, dy = F.y - B.y; let d = Math.hypot(dx, dy); const maxd = a + b - 1;
  let fx = F.x, fy = F.y; if (d > maxd) { fx = B.x + dx / d * maxd; fy = B.y + dy / d * maxd; d = maxd; }
  // tampak atas: lutut terangkat, jadi posisinya kira-kira di garis pangkal-ujung, sedikit menekuk ke depan/belakang
  const t = a / (a + b), ux = (fx - B.x) / (d || 1), uy = (fy - B.y) / (d || 1);
  const fwd = [Math.cos(sp.ang), Math.sin(sp.ang)], dir = l.i < 2 ? 1 : -1;
  const slack = Math.sqrt(Math.max(0, (a + b) ** 2 - d * d)) * 0.28;   // makin dekat kakinya, makin tinggi lututnya
  let px = -uy, py = ux; if ((px * fwd[0] + py * fwd[1]) * dir < 0) { px = -px; py = -py; }
  const kx = B.x + ux * d * t + px * slack, ky = B.y + uy * d * t + py * slack - (l.lift||0) * 6 * s;
  // ujung kaki: 75% ruas bawah = tibia, sisanya ujung runcing
  const tx = kx + (fx - kx) * .72, ty = ky + (fy - ky) * .72;
  // kaki hitam mengkilap bersegmen
  const ink = '#070707';
  seg(B.x, B.y, kx, ky, 4 * s, 3.2 * s, ink);
  seg(kx, ky, tx, ty, 3.2 * s, 2.3 * s, ink);
  seg(tx, ty, fx, fy, 2.3 * s, .25 * s, ink);
  // kilap tipis di sepanjang kaki biar kelihatan di background gelap
  cx.strokeStyle = 'rgba(225,225,235,.6)'; cx.lineWidth = 1.1 * s; cx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[B.x, B.y, kx, ky], [kx, ky, tx, ty], [tx, ty, fx, fy]]) {
    cx.beginPath(); cx.moveTo(x1 + (x2 - x1) * .15, y1 + (y2 - y1) * .15 - .9 * s); cx.lineTo(x1 + (x2 - x1) * .8, y1 + (y2 - y1) * .8 - .9 * s); cx.stroke(); }
  // sendi menonjol
  for (const [x, y, r] of [[kx, ky, 4], [tx, ty, 2.9], [B.x + (kx - B.x) * .5, B.y + (ky - B.y) * .5, 3.4]]) {
    cx.fillStyle = ink; cx.beginPath(); cx.arc(x, y, r * s, 0, 7); cx.fill();
    cx.fillStyle = 'rgba(230,230,240,.7)'; cx.beginPath(); cx.arc(x - .7 * s, y - .8 * s, r * .38 * s, 0, 7); cx.fill(); }
}

function drawSpider(now){
  const s = S();
  cx.save();
  if (intro) cx.globalAlpha = intro.alpha;
  // bayangan
  const jhs = jump.t < 1 ? Math.sin(jump.t * Math.PI) : 0;
  cx.fillStyle = `rgba(229,38,46,${.07 + jhs * .05})`; cx.beginPath();
  cx.ellipse(sp.x - Math.cos(sp.ang) * 22*s + 6*s, sp.y - Math.sin(sp.ang) * 22*s + 10*s, 34*s*(1 - jhs*.25), 26*s*(1 - jhs*.25), sp.ang, 0, 7); cx.fill();
  const jh = jump.t < 1 ? Math.sin(jump.t * Math.PI) : 0, k = 1 + jh * .32 - squash * .1;
  cx.translate(sp.x, sp.y - jh * 30 * s); cx.scale(k, k); cx.translate(-sp.x, -sp.y);
  legs.forEach(drawLeg);
  cx.translate(sp.x, sp.y); cx.rotate(sp.ang);
  const breathe = 1 + Math.sin(now / (sp.sleep > .5 ? 700 : 260)) * 0.025;
  // perut bulat hitam mengkilap dengan garis merah di punggung (seperti redback)
  cx.save(); cx.translate(-30*s, 0); cx.scale(breathe, breathe);
  const g = cx.createRadialGradient(-2*s, -10*s, 1*s, 0, 0, 30*s);
  g.addColorStop(0, '#5a5a62'); g.addColorStop(.25, '#1a1a1d'); g.addColorStop(1, '#020202');
  cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, 0, 30*s, 25*s, 0, 0, 7); cx.fill();
  cx.strokeStyle = 'rgba(255,255,255,.14)'; cx.lineWidth = 1; cx.stroke();
  cx.save(); cx.beginPath(); cx.ellipse(0, 0, 30*s, 25*s, 0, 0, 7); cx.clip();
  cx.shadowColor = '#ff2a2a'; cx.shadowBlur = 6*s; cx.fillStyle = '#d3161d';
  for (const [x, w, h] of [[16,5,3.6],[8,6.5,4.6],[-1,7,5],[-10,6.5,4.6],[-19,5.5,3.8],[-26,3.5,2.6]]) {
    cx.beginPath(); cx.ellipse(x*s, 0, w*s, h*s, 0, 0, 7); cx.fill(); }
  cx.restore();
  cx.fillStyle = 'rgba(255,255,255,.55)'; cx.beginPath(); cx.ellipse(6*s, -14*s, 7*s, 2.4*s, -.25, 0, 7); cx.fill();
  cx.fillStyle = 'rgba(255,255,255,.18)'; cx.beginPath(); cx.ellipse(-8*s, -17*s, 12*s, 3*s, -.1, 0, 7); cx.fill();
  cx.restore();
  // kepala-dada kecil mengkilap
  const h = cx.createRadialGradient(5*s, -4*s, .5*s, 4*s, 0, 11*s);
  h.addColorStop(0, '#6a6a72'); h.addColorStop(.35, '#141416'); h.addColorStop(1, '#020202');
  cx.fillStyle = h; cx.beginPath(); cx.ellipse(4*s, 0, 11*s, 9*s, 0, 0, 7); cx.fill();
  cx.strokeStyle = 'rgba(255,255,255,.14)'; cx.lineWidth = 1; cx.stroke();
  // taring
  cx.strokeStyle = '#2a2a2e'; cx.lineWidth = 2.2*s; cx.lineCap = 'round';
  for (const sg of [-1, 1]) { cx.beginPath(); cx.moveTo(13*s, sg*3*s); cx.quadraticCurveTo(20*s, sg*5*s, 19*s, sg*1*s); cx.stroke(); }
  // mata kecil mengkilap (nutup saat tidur/kedip)
  const shut = Math.max(sp.blink, sp.sleep > .55 ? 1 : 0);
  for (const [x, y, r] of [[11,-2.6,1.7],[11,2.6,1.7],[9,-5,1.1],[9,5,1.1]]) {
    cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(x*s, y*s, r*s, r*s*(1 - shut*.8), 0, 0, 7); cx.fill();
    if (shut < .5) { cx.fillStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.arc((x+.5)*s, (y-.5)*s, .5*s, 0, 7); cx.fill(); }
  }
  cx.restore();
}

/* ---------- jaring ---------- */
let strands = [], anchors = [], last = null, dragLen = 0;
const ANCHORS = '#home h1, #home .hero-description, #home .btn, #home .profile-frame, #home .floating-label, #home .hero-caption span, #about h2, #about .large-text, #about .body-text, #about .detail-item';
const els = () => [...document.querySelectorAll(ANCHORS)];
function anchorPos(a){ const r = a.el.getBoundingClientRect(); return { x: r.left + a.rx * r.width, y: r.top + a.ry * r.height }; }
function spinneret(){ const s = S(); return { x: sp.x - Math.cos(sp.ang) * 58*s, y: sp.y - Math.sin(sp.ang) * 58*s }; }
function nearestEdge(r, p){
  const x = Math.max(r.left, Math.min(r.right, p.x)), y = Math.max(r.top, Math.min(r.bottom, p.y));
  if (p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom) {
    const dl = p.x - r.left, dr = r.right - p.x, dt = p.y - r.top, db = r.bottom - p.y, m = Math.min(dl, dr, dt, db);
    return m === dl ? { x: r.left, y: p.y } : m === dr ? { x: r.right, y: p.y } : m === dt ? { x: p.x, y: r.top } : { x: p.x, y: r.bottom };
  }
  return { x, y };
}
function updateWeb(){
  if (sp.sleep > .3) return;
  const p = spinneret();
  for (const el of els()) {
    const r = el.getBoundingClientRect(); if (r.width < 4) continue;
    const q = nearestEdge(r, p); if (Math.hypot(q.x - p.x, q.y - p.y) > 10) continue;
    if (last) { const lp = anchorPos(last); if (Math.hypot(lp.x - q.x, lp.y - q.y) < 70) continue; }
    const a = { el, rx: (q.x - r.left) / r.width, ry: (q.y - r.top) / r.height, born: performance.now() };
    if (last) {
      strands.push({ a: last, b: a, born: a.born });
      // benang silang ke jangkar terdekat biar kelihatan seperti jaring
      const ap = anchorPos(a);
      anchors.filter(o => o !== last).map(o => ({ o, d: Math.hypot(anchorPos(o).x - ap.x, anchorPos(o).y - ap.y) }))
        .filter(o => o.d < 420 && o.d > 60).sort((m, n) => m.d - n.d).slice(0, 2)
        .forEach((o, i) => { if (i === 0 || Math.random() < .5) strands.push({ a, b: o.o, born: a.born + 120 * (i + 1) }); });
    }
    anchors.push(a); last = a;
    if (strands.length > 160) strands.splice(0, strands.length - 160);
    if (anchors.length > 80) anchors.splice(0, anchors.length - 80);
    break;
  }
}
function silk(p, q, alpha, prog = 1){
  const len = Math.hypot(q.x - p.x, q.y - p.y), sag = Math.min(40, len * 0.07);
  const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2 + sag;
  cx.strokeStyle = `rgba(255,255,255,${alpha})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(p.x, p.y);
  if (prog >= 1) cx.quadraticCurveTo(mx, my, q.x, q.y);
  else { const t = prog, ax = p.x + (mx - p.x) * t, ay = p.y + (my - p.y) * t, bx = mx + (q.x - mx) * t, by = my + (q.y - my) * t;
    cx.quadraticCurveTo(ax, ay, ax + (bx - ax) * t, ay + (by - ay) * t); }
  cx.stroke();
}
function drawWeb(now){
  for (const st of strands) { const prog = Math.min(1, (now - st.born) / 350); if (prog <= 0) continue;
    silk(anchorPos(st.a), anchorPos(st.b), .55, prog); }
  cx.fillStyle = 'rgba(255,255,255,.85)';
  for (const a of anchors) { const p = anchorPos(a); cx.beginPath(); cx.arc(p.x, p.y, 1.7, 0, 7); cx.fill(); }
  if (last) silk(anchorPos(last), spinneret(), .8);
}
function clearWeb(){ strands = []; anchors = []; last = null; }
const kd = e => { if (e.key === 'Delete' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) clearWeb(); };

/* ---------- lalat ---------- */
const fly = { x: pointer.x + 120, y: pointer.y - 60, vx: 60, vy: -30, t: Math.random() * 100 };
function updateFly(dt){
  fly.t += dt;
  fly.vx += (Math.sin(fly.t * 1.7) * 160 + Math.cos(fly.t * 0.6) * 90) * dt;
  fly.vy += (Math.cos(fly.t * 2.1) * 160 + Math.sin(fly.t * 0.8) * 90) * dt;
  const dx = fly.x - sp.x, dy = fly.y - sp.y, d = Math.hypot(dx, dy);
  if (d < 90 && sp.sleep < .5) { fly.vx += dx / d * 900 * dt; fly.vy += dy / d * 900 * dt; }   // kabur dari laba-laba
  const v = Math.hypot(fly.vx, fly.vy), max = 220; if (v > max) { fly.vx *= max / v; fly.vy *= max / v; }
  fly.x += fly.vx * dt; fly.y += fly.vy * dt;
  const z = zr(); if (fly.x < z.l || fly.x > z.r) fly.vx *= -1; if (fly.y < z.t || fly.y > z.b) fly.vy *= -1;
  fly.x = Math.max(z.l, Math.min(z.r, fly.x)); fly.y = Math.max(z.t, Math.min(z.b, fly.y));
}
function drawFly(now){ // kepik
  const s = S() * 1.6, flap = Math.sin(now / 22);
  cx.save(); cx.translate(fly.x, fly.y); cx.rotate(Math.atan2(fly.vy, fly.vx));
  // sayap tipis yang mengepak
  cx.fillStyle = 'rgba(255,255,255,.22)';
  for (const sg of [-1, 1]) { cx.beginPath(); cx.ellipse(-3*s, sg*(7 + flap*2)*s, 8*s, 3.5*s, sg*(.6 + flap*.25), 0, 7); cx.fill(); }
  // kepala
  cx.fillStyle = '#0b0b0b'; cx.beginPath(); cx.ellipse(6*s, 0, 3.4*s, 3.8*s, 0, 0, 7); cx.fill();
  cx.fillStyle = '#fff'; for (const y of [-1.8, 1.8]) { cx.beginPath(); cx.arc(7.2*s, y*s, .9*s, 0, 7); cx.fill(); }
  // cangkang merah, sedikit terbuka saat terbang
  const open = .18 + Math.abs(flap) * .06;
  for (const sg of [-1, 1]) {
    cx.save(); cx.rotate(sg * open);
    const gr = cx.createRadialGradient(-1*s, sg*-2*s, .5*s, 0, 0, 8*s);
    gr.addColorStop(0, '#ff5b52'); gr.addColorStop(1, '#c4160f');
    cx.fillStyle = gr; cx.beginPath(); cx.ellipse(-1*s, 0, 7*s, 6*s, 0, sg > 0 ? 0 : Math.PI, sg > 0 ? Math.PI : Math.PI * 2); cx.closePath(); cx.fill();
    cx.fillStyle = '#0b0b0b';
    for (const [x, y, r] of [[1.5, 2.6, 1.3], [-3, 3.3, 1.5], [-5.6, 1.6, 1]]) { cx.beginPath(); cx.arc(x*s, sg*y*s, r*s, 0, 7); cx.fill(); }
    cx.restore();
  }
  cx.strokeStyle = '#0b0b0b'; cx.lineWidth = .8*s; cx.beginPath(); cx.moveTo(4*s, 0); cx.lineTo(-8*s, 0); cx.stroke();
  cx.restore();
}

function drawRings(dt){
  for (const r of rings) { r.life += dt; const p = r.life / .45;
    cx.strokeStyle = `rgba(255,255,255,${.5 * (1 - p)})`; cx.lineWidth = 1.2;
    cx.beginPath(); cx.ellipse(r.x, r.y + 6, (14 + p * 36) * S(), (6 + p * 14) * S(), 0, 0, 7); cx.stroke(); }
  rings = rings.filter(r => r.life < .45);
}

/* ---------- zzz ---------- */
let zs = [], zTimer = 0;
function updateZ(dt){
  zTimer -= dt;
  if (sp.sleep > .7 && zTimer <= 0) { zs.push({ x: sp.x + 10, y: sp.y - 20, life: 0 }); zTimer = .9; }
  zs.forEach(z => { z.life += dt; z.y -= 26 * dt; z.x += Math.sin(z.life * 3) * 12 * dt; });
  zs = zs.filter(z => z.life < 2.2);
}
function drawZ(){
  for (const z of zs) { cx.fillStyle = `rgba(255,255,255,${1 - z.life / 2.2})`;
    cx.font = `italic 700 ${16 + z.life * 8}px 'Playfair Display', serif`; cx.fillText('z', z.x, z.y); }
}

/* ---------- loop ---------- */
let prev = performance.now(), prevSX = scrollX, prevSY = scrollY;
function frame(now){
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  // ikut geser saat halaman di-scroll, supaya laba-laba tetap di wilayahnya
  const z = zr();
  // laba-laba menempel di halaman: saat di-scroll dia tertinggal di tempatnya, lalu mengejar kursor
  { const dx = prevSX - scrollX, dy = prevSY - scrollY; prevSX = scrollX; prevSY = scrollY;
    if (dx || dy) { for (const o of [sp, fly, ...(intro ? [intro.a, ...(intro.cut ? [intro.cut.e] : [])] : []), ...legs.map(l => l.foot), ...legs.filter(l => l.t < 1).flatMap(l => [l.from, l.to]), ...zs, ...rings, { get x(){return jump.fx}, set x(v){jump.fx=v;jump.tx+=dx}, get y(){return jump.fy}, set y(v){jump.fy=v;jump.ty+=dy} }]) { o.x += dx; o.y += dy; } } }
  pointer.x = Math.max(z.l + 30, Math.min(z.r - 30, pointer.x)); pointer.y = Math.max(z.t + 30, Math.min(z.b - 30, pointer.y));
  updateSpider(dt, now); updateFly(dt); updateZ(dt);
  cx.clearRect(0, 0, W, H);
  if (z.b - z.t > 20) {
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); cx.clip();
    drawRings(dt); drawFly(now); drawIntroThread(); drawSpider(now); drawZ();
    cx.restore();
  }
  raf = requestAnimationFrame(frame);
}
let raf = requestAnimationFrame(frame);
offs.push(() => cancelAnimationFrame(raf));
return () => offs.forEach(f => f());
}
