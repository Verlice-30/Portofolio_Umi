import { useEffect, useRef, useState } from "react";

// Rule book 3D: terlipat & diikat tali rami -> klik: tali lepas -> klik: lipatan terbuka -> lembar bisa diputar & dibalik.
// Lembar 4 kolom x 3 baris. Lipat: 3 baris ke bawah (akordeon: baris 2 ke belakang, baris 3 ke belakang lagi), lalu 4 kolom ke samping (akordeon).
const G = 0.6; // jarak antar lapisan kertas (px)
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const COL = { 1: [1, 1], 2: [-1, -1], 3: [1, 1] }; // [arah putar, arah offset]

function Twine({ back, pw, ph, phase }) {
  return (
  <svg className={"rb-twine" + (phase === "tied" ? "" : phase === "untying" ? " off" : " gone")} style={{ width: pw, height: ph, transform: back ? `rotateY(180deg) translateZ(${14 * G + 2}px)` : "translateZ(2px)" }} viewBox="0 0 100 95" overflow="visible">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path className="tw tw-v" pathLength="1" d="M50 -3 L50 98" />
      <path className="tw tw-h" pathLength="1" d="M-3 40 L103 40" />
      {!back && <g className="tw-bow">
        <path className="tw tw-l1" pathLength="1" d="M50 40 C28 17 6 25 24 37 C34 44 46 41 50 40" />
        <path className="tw tw-l2" pathLength="1" d="M50 40 C72 17 94 25 76 37 C66 44 54 41 50 40" />
        <path className="tw tw-t1" pathLength="1" d="M50 40 C56 55 64 65 78 73" />
        <path className="tw tw-t2" pathLength="1" d="M50 40 C44 55 40 67 34 76" />
        <circle className="tw-knot" cx="50" cy="40" r="3.2" fill="#b9935a" stroke="none" />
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

  const sheetW = Math.min(box.w * 0.9, box.h * 1.3);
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

  const untie = () => { if (ph_.current !== "tied") return; setP("untying"); setTimeout(() => { if (ph_.current === "untying") setP("untied"); }, 1900); };
  const open = async () => {
    if (ph_.current !== "untied") return;
    const id = ++S.current.run; setP("opening");
    view(S.current.rx > 20 ? 38 : S.current.rx, near(S.current.ry, 0), 700);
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
  const reset = () => view(phase === "open" ? 38 : start.rx, near(S.current.ry, 0) + (phase === "open" ? 0 : start.ry), 700);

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
