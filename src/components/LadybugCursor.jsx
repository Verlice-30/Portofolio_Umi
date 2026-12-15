import { useEffect, useRef } from "react";

// kursor kepik: mengikuti mouse; saat klik, sayap (elytra) membuka & mengepak
export default function LadybugCursor() {
  const box = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = box.current, root = document.documentElement;
    root.classList.add("has-lb");
    let t;
    const move = (e) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.classList.add("on");
      el.classList.toggle("hov", !!e.target.closest?.("a, button, [role='button'], input, label, .scatter-card, .fb-book, .fb2"));
    };
    const down = () => { el.classList.remove("flap"); void el.offsetWidth; el.classList.add("flap"); clearTimeout(t); t = setTimeout(() => el.classList.remove("flap"), 900); };
    const leave = () => el.classList.remove("on");
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", down);
    document.addEventListener("mouseleave", leave);
    return () => { root.classList.remove("has-lb"); window.removeEventListener("mousemove", move); window.removeEventListener("mousedown", down); document.removeEventListener("mouseleave", leave); clearTimeout(t); };
  }, []);
  return (
    <div className="lb-cursor" ref={box} aria-hidden="true">
      <div className="lb-in">
        <img src="/images/lb-body.webp" alt="" />
        <img src="/images/lb-wl.webp" alt="" className="lb-wl" />
        <img src="/images/lb-wr.webp" alt="" className="lb-wr" />
      </div>
    </div>
  );
}
