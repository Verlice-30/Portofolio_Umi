import { useEffect, useRef, useState } from "react";

// Rule book 3D: terlipat & diikat tali rami -> klik: tali lepas -> klik: lipatan terbuka -> lembar bisa diputar & dibalik.
// Lembar 4 kolom x 3 baris. Lipat: 3 baris ke bawah (akordeon: baris 2 ke belakang, baris 3 ke belakang lagi), lalu 4 kolom ke samping (akordeon).
const G = 0.6; // jarak antar lapisan kertas (px)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const COL = { 1: [1, 1], 2: [-1, -1], 3: [1, 1] }; // [arah putar, arah offset]

const cl = (x) => Math.max(0, Math.min(1, x));
const sg = (t, a, b) => cl((t - a) / (b - a));
const UNTIE_MS = 3400;

// Tali: simpul longgar -> tali ditarik -> pita mengecil -> simpul terbuka -> tali kendur & ditarik lepas.
function Twine({ back, pw, ph, phase }) {
  const R = useRef({});
  const draw = (t) => {
    const r = R.current; if (!r.v) return;
    const set = (el, o) => { if (el) for (const k in o) el.setAttribute(k, o[k]); };
    const lf = 1 - ease(sg(t, 0.14, 0.52)), p = ease(sg(t, 0.0, 0.42)), q = ease(sg(t, 0.06, 0.42));
    const kn = ease(sg(t, 0.22, 0.5)), kOff = ease(sg(t, 0.5, 0.64));
    const sag = ease(sg(t, 0.46, 0.72)), u = ease(sg(t, 0.62, 1)), fade = 1 - sg(t, 0.93, 1);
    const f = (n) => n.toFixed(2);
    const L = (s) => `M50 40 C${f(50 - 22 * lf * s)} ${f(40 - 23 * lf)} ${f(50 - 44 * lf * s)} ${f(40 - 15 * lf)} ${f(50 - 26 * lf * s)} ${f(40 - 3 * lf)} C${f(50 - 16 * lf * s)} ${f(40 + 4 * lf)} ${f(50 - 4 * lf * s)} ${f(40 + 1 * lf)} 50 40`;
    set(r.l1, { d: L(1), opacity: lf > 0.03 ? 1 : 0 });
    set(r.l2, { d: L(-1), opacity: lf > 0.03 ? 1 : 0 });
    const tail = 1 - sg(t, 0.6, 0.9) * 0.0;
    set(r.t1, { d: `M50 40 C${f(56 + 4 * p)} ${f(55 + 5 * p)} ${f(64 + 10 * p)} ${f(65 + 9 * p)} ${f(78 + 22 * p)} ${f(73 + 14 * p)}`, opacity: fade * tail });
    set(r.t2, { d: `M50 40 C${f(44 - 3 * q)} ${f(55 + 3 * q)} ${f(40 - 7 * q)} ${f(67 + 6 * q)} ${f(34 - 12 * q)} ${f(76 + 12 * q)}`, opacity: fade * tail });
    set(r.knot, { r: f(3.2 + 2.4 * kn), opacity: (1 - kOff) * (1 - 0.35 * kn), cx: 50, cy: 40 });
    const dh = `M-3 40 Q50 ${f(40 + 12 * sag)} 103 40`, dv = `M50 -3 Q${f(50 + 9 * sag)} 47 50 98`;
    set(r.h, { d: dh, "stroke-dasharray": `${f(1 - 0 * u)} 3`, "stroke-dashoffset": f(-u), opacity: fade, transform: `translate(0 ${f(8 * u)})` });
    set(r.v, { d: dv, "stroke-dasharray": `${f(1 - u)} 3`, "stroke-dashoffset": 0, opacity: fade, transform: `translate(${f(5 * u)} 0)` });
    if (r.bow) r.bow.setAttribute("transform", `rotate(${f(-4 * Math.sin(Math.min(1, t * 3.2) * Math.PI))} 50 40)`);
  };
  useEffect(() => {
    if (phase === "tied") { draw(0); return; }
    if (phase !== "untying") return;
    let raf, t0 = performance.now();
    const step = (now) => { const t = cl((now - t0) / UNTIE_MS); draw(t); if (t < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);
  return (
  <svg className={"rb-twine" + (phase === "tied" || phase === "untying" ? "" : " gone")} style={{ width: pw, height: ph, transform: back ? `rotateY(180deg) translateZ(${14 * G + 2}px)` : "translateZ(2px)" }} viewBox="0 0 100 95" overflow="visible">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path ref={(e) => { R.current.v = e; }} className="tw tw-v" pathLength="1" strokeDasharray="1 3" d="M50 -3 Q50 47 50 98" />
      <path ref={(e) => { R.current.h = e; }} className="tw tw-h" pathLength="1" strokeDasharray="1 3" d="M-3 40 Q50 40 103 40" />
      {!back && <g ref={(e) => { R.current.bow = e; }} className="tw-bow">
        <path ref={(e) => { R.current.l1 = e; }} className="tw tw-l1" d="M50 40 C28 17 6 25 24 37 C34 44 46 41 50 40" />
        <path ref={(e) => { R.current.l2 = e; }} className="tw tw-l2" d="M50 40 C72 17 94 25 76 37 C66 44 54 41 50 40" />
        <path ref={(e) => { R.current.t1 = e; }} className="tw tw-t1" d="M50 40 C56 55 64 65 78 73" />
        <path ref={(e) => { R.current.t2 = e; }} className="tw tw-t2" d="M50 40 C44 55 40 67 34 76" />
        <circle ref={(e) => { R.current.knot = e; }} className="tw-knot" cx="50" cy="40" r="3.2" fill="#b9935a" stroke="none" />
      </g>}
    </g>
  </svg>
);
}

export default function RuleBook3D({ base, ratio = 7047 / 5000, title, en = true, start = { rx: 42, ry: -8 } }) {
  const stage = useRef(null), rot = useRef(null), pos = useRef(null), obj = useRef(null);
  const S = useRef({ rx: start.rx, ry: start.ry, v: { r: 1, s: 1, c1: 1, c2: 1, c3: 1 }, drag: null, moved: 0, run: 0 });
  const dims = useRef({ pw: 100, ph: 140, fs: 1 });
  const [box, setBox] = useState({ w: 600, h: 440 });
  const [phase, setPhase] = useState("tied"); // tied | untying | untied | opening | open | closing
  const ph_ = useRef("tied"); const setP = (p) => { ph_.current = p; setPhase(p); };

  const sheetW = Math.min(box.w * 0.86, box.h * 1.02);
  const pw = sheetW / 4, ph = sheetW / ratio / 3;
  const fs = Math.max(1, (0.66 * Math.min(box.w, box.h)) / ph);
  dims.current = { pw, ph, fs };

  const layout = () => {
    const { pw, ph, fs } = dims.current, v = S.current.v;
    const fold = (v.r + v.s + v.c1 + v.c2 + v.c3) / 5;
    const cx = pw * (0.5 + 1.5 * (1 - (v.c1 + v.c2 + v.c3) / 3)), cy = (ph * (1 + (1 - v.r) * (1 + (1 - v.s)))) / 2;
    pos.current.style.transform = `scale(${1 + (fs - 1) * fold}) translate3d(${-cx}px,${-cy}px,0)`;
    for (const k of ["r", "s", "c1", "c2", "c3"]) obj.current.style.setProperty("--" + k, v[k]);
  };
  const turn = () => { const s = S.current; rot.current.style.transform = `rotateX(${s.rx}deg) rotateY(${s.ry}deg)`; };

  useEffect(() => {
    const el = stage.current;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  useEffect(() => { layout(); turn(); });

  const tween = (key, to, ms, id) => new Promise((res) => {
    const v = S.current.v, from = v[key], t0 = performance.now();
    const f = (t) => {
      if (S.current.run !== id) return res();
      const k = Math.min(1, (t - t0) / ms);
      v[key] = from + (to - from) * ease(k); layout();
      k < 1 ? requestAnimationFrame(f) : res();
    };
    requestAnimationFrame(f);
  });
  const view = (rx, ry, ms = 800) => {
    rot.current.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.2,1)`; S.current.rx = rx; S.current.ry = ry; turn();
    setTimeout(() => { if (rot.current) rot.current.style.transition = "none"; }, ms + 50);
  };
  const near = (a, to) => Math.round((a - to) / 360) * 360 + to;

  const untie = () => { if (ph_.current !== "tied") return; setP("untying"); setTimeout(() => { if (ph_.current === "untying") setP("untied"); }, UNTIE_MS + 100); };
  const open = async () => {
    if (ph_.current !== "untied") return;
    const id = ++S.current.run; setP("opening");
    view(S.current.rx > 20 ? 24 : S.current.rx, near(S.current.ry, 0), 700);
    await tween("r", 0, 800, id); await tween("s", 0, 800, id); await tween("c1", 0, 600, id); await tween("c2", 0, 600, id); await tween("c3", 0, 600, id);
    if (S.current.run === id) setP("open");
  };
  const close = async () => {
    if (ph_.current !== "open") return;
    const id = ++S.current.run; setP("closing");
    view(start.rx, near(S.current.ry, 0) + start.ry, 900);
    await tween("c3", 1, 500, id); await tween("c2", 1, 500, id); await tween("c1", 1, 500, id); await tween("s", 1, 700, id); await tween("r", 1, 700, id);
    if (S.current.run === id) setP("untied");
  };
  const retie = () => { if (ph_.current === "untied") setP("tied"); };
  const main = () => (phase === "tied" ? untie() : phase === "untied" ? open() : phase === "open" ? close() : null);

  const down = (e) => { const s = S.current; s.drag = { x: e.clientX, y: e.clientY }; s.moved = 0; rot.current.style.transition = "none"; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => {
    const s = S.current; if (!s.drag) return;
    const dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y; s.moved += Math.abs(dx) + Math.abs(dy);
    s.ry += dx * 0.5; s.rx = Math.max(-100, Math.min(100, s.rx - dy * 0.5)); s.drag = { x: e.clientX, y: e.clientY }; turn();
  };
  const up = () => { const s = S.current; const was = s.drag; s.drag = null; if (was && s.moved < 8 && (ph_.current === "tied" || ph_.current === "untied")) main(); };
  const flip = () => view(S.current.rx, Math.round(S.current.ry / 180) * 180 + 180, 700);
  const reset = () => view(phase === "open" ? 24 : start.rx, near(S.current.ry, 0) + (phase === "open" ? 0 : start.ry), 700);

  const panel = (r, c) => {
    const st = { width: pw, height: ph, position: "absolute", transformOrigin: "0 0", transformStyle: "preserve-3d" };
    if (r === 1 && c === 0) { st.left = 0; st.top = ph; st.transform = `rotateX(calc(var(--r) * -180deg)) translateZ(calc(var(--r) * ${7 * G}px))`; }
    else if (r === 2 && c === 0) { st.left = 0; st.top = ph; st.transform = `rotateX(calc(var(--s) * 180deg)) translateZ(calc(var(--s) * ${-7 * G}px))`; }
    else if (c > 0) { const [a, o] = COL[c]; st.left = pw; st.top = 0; st.transform = `rotateY(calc(var(--c${c}) * ${a * 180}deg)) translateZ(calc(var(--c${c}) * ${o * G}px))`; }
    else { st.left = 0; st.top = 0; }
    const img = (u) => `url("${u}") center / 100% 100% no-repeat`;
    return (
      <div key={`${r}${c}`} className="rb-pn" style={st}>
        <div className="rb-face" style={{ background: img(`${base}/f-${r}${c}.webp`) }} />
        <div className="rb-face rb-back" style={{ background: img(`${base}/b-${r}${3 - c}.webp`) }} />
        {c < 3 && panel(r, c + 1)}
        {r === 0 && c === 0 && panel(1, 0)}
        {r === 1 && c === 0 && panel(2, 0)}
      </div>
    );
  };

  const hint = phase === "tied" ? (en ? "Click to untie the twine" : "Klik untuk melepas tali")
    : phase === "untied" ? (en ? "Click to unfold" : "Klik untuk membuka lipatan")
    : phase === "open" ? (en ? "Drag to rotate" : "Geser untuk memutar") : "";
  const mainLabel = phase === "untying" ? "…" : phase === "tied" ? (en ? "Untie" : "Lepas tali") : phase === "untied" ? (en ? "Unfold" : "Buka lipatan") : phase === "open" ? (en ? "Fold" : "Lipat lagi") : "…";

  return (
    <div className="m3d rb">
      <div className="m3d-stage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => (S.current.drag = null)}
        style={{ perspective: Math.max(box.w, box.h) * 2.2, cursor: phase === "tied" || phase === "untied" ? "pointer" : undefined }} role="img" aria-label={title}>
        <div className="m3d-obj" ref={rot} style={{ transformStyle: "preserve-3d" }}>
          <div className="rb-pos" ref={pos} style={{ transformStyle: "preserve-3d" }}>
            <div ref={obj} className="rb-obj" style={{ transformStyle: "preserve-3d", position: "absolute", left: 0, top: 0 }}>
              {panel(0, 0)}
              <div className="rb-tw-wrap" style={{ transformStyle: "preserve-3d" }}><Twine pw={pw} ph={ph} phase={phase} /><Twine back pw={pw} ph={ph} phase={phase} /></div>
            </div>
          </div>
        </div>
        <div className="m3d-shadow" style={{ width: Math.max(box.w * 0.45, 120) }} />
      </div>
      <div className="m3d-bar">
        <span className="m3d-hint">{hint}</span>
        <button type="button" onClick={main} disabled={phase === "untying" || phase === "opening" || phase === "closing"}>{mainLabel}</button>
        {phase === "untied" && <button type="button" onClick={retie}>{en ? "Tie again" : "Ikat lagi"}</button>}
        <button type="button" onClick={flip}>{en ? "Flip over" : "Balik"}</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
      <p className="m3d-title">{title}</p>
    </div>
  );
}
