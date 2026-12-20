import { useEffect, useRef, useState } from "react";

// Model 3D ringan (CSS 3D, tanpa library): balok dengan 6 sisi bertekstur.
// w = lebar, h = tinggi, d = tebal (satuan bebas, hanya rasio yang dipakai).
// faces: front/back = w×h, left/right = d×h, up/down = w×d. Sisi tanpa gambar dicat `edge`.
const START = { rx: 52, ry: -28 };

export default function Model3D({ w, h, d, faces, edge = "#2c2418", title, start = START, en = true, grab = true, fit = 1.15, round = 0 }) {
  const stage = useRef(null);
  const obj = useRef(null);
  const st = useRef({ ...start, drag: null, auto: true, anim: false });
  const [box, setBox] = useState({ w: 600, h: 440 });

  useEffect(() => {
    const el = stage.current;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const apply = () => {
    const s = st.current;
    if (obj.current) obj.current.style.transform = `rotateX(${s.rx}deg) rotateY(${s.ry}deg)`;
  };
  useEffect(() => {
    apply();
    let raf, last = performance.now();
    const loop = (t) => {
      const s = st.current;
      if (s.auto && !s.drag && !s.anim && !matchMedia("(prefers-reduced-motion: reduce)").matches) { s.ry += (t - last) * 0.012; apply(); }
      last = t;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const down = (e) => { const s = st.current; s.drag = { x: e.clientX, y: e.clientY }; s.auto = false; s.anim = false; obj.current.style.transition = "none"; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e) => {
    const s = st.current; if (!s.drag) return;
    s.ry += (e.clientX - s.drag.x) * 0.5;
    s.rx = Math.max(-100, Math.min(100, s.rx - (e.clientY - s.drag.y) * 0.5));
    s.drag = { x: e.clientX, y: e.clientY }; apply();
  };
  const up = () => { st.current.drag = null; };
  const animate = (fn) => {
    const s = st.current; s.auto = false; s.anim = true;
    obj.current.style.transition = "transform .7s cubic-bezier(.3,.7,.2,1)";
    fn(s); apply();
    setTimeout(() => { s.anim = false; if (obj.current) obj.current.style.transition = "none"; }, 760);
  };
  const flip = () => animate((s) => { s.ry = Math.round(s.ry / 180) * 180 + 180; });
  const reset = () => animate((s) => { s.rx = start.rx; s.ry = Math.round(s.ry / 360) * 360 + start.ry; });
  const top = () => animate((s) => { s.rx = 0; s.ry = Math.round(s.ry / 360) * 360; });

  // skala: seluruh balok (termasuk saat berputar) harus muat di panggung
  const R = Math.sqrt(w * w + h * h + d * d) / 2;
  const k = Math.min(box.w, box.h) * fit / (2 * R);
  const W = w * k, H = h * k, D = Math.max(d * k, 2);
  const px = (n) => `${n}px`;
  const face = (key, fw, fh, tf) => ({
    key, style: { width: px(fw), height: px(fh), marginLeft: px(-fw / 2), marginTop: px(-fh / 2), transform: tf, borderRadius: round && (key === "front" || key === "back") ? `${round * 100}%` : 0, background: faces[key] ? `#fff url("${faces[key]}") center / 100% 100% no-repeat` : edge },
  });
  const list = [
    face("front", W, H, `translateZ(${D / 2}px)`),
    face("back", W, H, `rotateY(180deg) translateZ(${D / 2}px)`),
    face("right", D, H, `rotateY(90deg) translateZ(${W / 2}px)`),
    face("left", D, H, `rotateY(-90deg) translateZ(${W / 2}px)`),
    face("down", W, D, `rotateX(-90deg) translateZ(${H / 2}px)`),
    face("up", W, D, `rotateX(90deg) rotateZ(180deg) translateZ(${H / 2}px)`),
  ];

  return (
    <div className="m3d">
      <div className="m3d-stage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ perspective: px(Math.max(box.w, box.h) * 2.2) }} role="img" aria-label={title}>
        <div className="m3d-obj" ref={obj} style={{ transformStyle: "preserve-3d" }}>
          {list.map((f) => <div key={f.key} className="m3d-face" style={f.style} />)}
        </div>
        <div className="m3d-shadow" style={{ width: px(Math.max(W, H) * 0.9) }} />
      </div>
      <div className="m3d-bar">
        <span className="m3d-hint">{grab ? (en ? "Drag to rotate" : "Geser untuk memutar") : ""}</span>
        <button type="button" onClick={flip}>{en ? "Flip over" : "Balik"}</button>
        <button type="button" onClick={top}>{en ? "Front view" : "Tampak depan"}</button>
        <button type="button" onClick={reset}>{en ? "Reset" : "Reset"}</button>
      </div>
      <p className="m3d-title">{title}</p>
    </div>
  );
}
