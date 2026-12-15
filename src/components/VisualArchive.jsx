import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ROOT, deepPath } from "../folders.js";
import { useLang } from "../i18n.jsx";

const clean = (s) => s.replace(/,/g, " &");

const REST = [45, 0, -45];   // sudut gantung tiap tag (derajat), saling menimpa

export default function VisualArchive() {
  const { lang } = useLang();
  const en = lang === "en";
  const fan = useRef(null);
  const hov = useRef([false, false, false]);

  // fisika sederhana: tiap tag adalah bandul yang tergantung di pin (pegas + redaman + gravitasi saat jatuh), angin pelan, dan ditarik naik saat dipilih
  useEffect(() => {
    const root = fan.current;
    if (!root) return;
    const tags = [...root.querySelectorAll(".porto-tag")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = tags.map((_, i) => ({ th: 0, w: 0, y: 0, vy: 0, ph: i * 2.1 }));
    let raf = 0, last = 0, t = 0, visible = false, kicked = false;
    const sc = () => (window.innerWidth <= 650 ? 0.9 : 1);
    const apply = () => tags.forEach((el, i) => {
      const o = st[i];
      el.style.setProperty("--th", `${REST[i] * sc() + o.th}deg`);
      el.style.setProperty("--py", `${o.y}em`);
      el.style.setProperty("--sy", `${Math.max(0.35, 1 + o.y / 10.7)}`);
    });
    const step = (now) => {
      raf = requestAnimationFrame(step);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now; t += dt;
      st.forEach((o, i) => {
        // bandul: pegas ke sudut gantung + redaman + hembusan angin pelan
        const wind = (Math.sin(t * 0.9 + o.ph) * 1.6 + Math.sin(t * 0.37 + o.ph * 1.7) * 1.1) * 0.6;
        o.w += (-9 * o.th - (hov.current[i] ? 3 : 0.75) * o.w + wind) * dt;
        o.w = Math.max(-90, Math.min(90, o.w));
        o.th = Math.max(-38, Math.min(38, o.th + o.w * dt));
        // ditarik naik (dipilih) lalu jatuh kembali karena gravitasi, memantul sedikit
        const target = hov.current[i] ? -2.6 : 0;
        const k = hov.current[i] ? 80 : 42, c = hov.current[i] ? 11 : 4.2;
        o.vy += (-k * (o.y - target) - c * o.vy) * dt;
        o.y += o.vy * dt;
        if (o.y > 0.35) { o.y = 0.35; o.vy *= -0.2; }   // tali tidak bisa lebih panjang dari aslinya
      });
      apply();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !kicked && !reduce) {   // jatuh menggantung: mulai dari ayunan besar
        kicked = true;
        st.forEach((o, i) => { o.th = (i % 2 ? -1 : 1) * (26 + i * 4); o.w = 0; o.y = -3.2; o.vy = 0; });
      }
    }, { threshold: 0.15 });
    io.observe(root);
    apply();
    if (!reduce) raf = requestAnimationFrame(step);
    const onEnter = (i) => () => { hov.current[i] = true; st[i].w += (i === 1 ? 1 : i === 0 ? -1 : 1) * 14; };
    const onLeave = (i) => () => { hov.current[i] = false; st[i].w += (i === 1 ? -1 : i === 0 ? 1 : -1) * 10; };
    const onMove = (i) => (e) => { st[i].w += Math.max(-10, Math.min(10, -(e.movementX || 0) * 0.35)); };
    const hs = tags.map((el, i) => [onEnter(i), onLeave(i), onMove(i)]);
    tags.forEach((el, i) => { el.addEventListener("pointerenter", hs[i][0]); el.addEventListener("pointerleave", hs[i][1]); el.addEventListener("pointermove", hs[i][2]); });
    const onFocus = (i) => () => { hov.current[i] = true; };
    const onBlur = (i) => () => { hov.current[i] = false; };
    tags.forEach((el, i) => { el.addEventListener("focusin", onFocus(i)); el.addEventListener("focusout", onBlur(i)); });
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      tags.forEach((el, i) => { el.removeEventListener("pointerenter", hs[i][0]); el.removeEventListener("pointerleave", hs[i][1]); el.removeEventListener("pointermove", hs[i][2]); });
    };
  }, []);
  return (
    <section className="section archive" id="archive">
      <div className="section-heading">
        <p className="eyebrow">04 / {en ? "PORTFOLIO" : "PORTOFOLIO"}</p>
        <h2>{en ? "Browse the " : "Lihat "}<span>{en ? "Portfolio." : "Portofolio."}</span></h2>
        <p className="archive-intro">
          {en ? "Pick a folder to open the portfolio directly."
              : "Pilih folder untuk langsung membuka portofolionya."}
        </p>
      </div>

      <motion.div className="porto-fan" ref={fan} initial={{ opacity: 0, y: -26 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <defs>
            <filter id="rope-soft" x="-30%" y="-5%" width="160%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" result="d" />
              <feGaussianBlur in="d" stdDeviation=".35" />
            </filter>
            <radialGradient id="pin-g" cx="36%" cy="30%" r="75%"><stop offset="0" stopColor="#fff2b8" /><stop offset=".35" stopColor="#f2b705" /><stop offset="1" stopColor="#8a6200" /></radialGradient>
          </defs>
        </svg>
        {ROOT.map((f, i) => (
          <div key={f.slug} className={`porto-tag${i === 1 ? " long" : ""}`} style={{ "--th": `${REST[i % 3]}deg`, "--i": i }}>
            <Link to={`/projects/${deepPath(f).join("/")}`} className="porto-pull">
              <svg className="porto-string" viewBox="0 0 40 171" aria-hidden="true">
                <g filter="url(#rope-soft)" fill="none" strokeLinecap="round">
                  {["M20 2 C 6 40, 7 118, 20 168", "M20 2 C 34 40, 33 118, 20 168"].map((d) => (
                    <g key={d}>
                      <path d={d} stroke="#8a6200" strokeWidth="4.6" />
                      <path d={d} stroke="#f2b705" strokeWidth="3.2" />
                      <path d={d} stroke="#ffe9a0" strokeWidth=".9" strokeDasharray="2.2 2.6" transform="translate(-.5 0)" opacity=".8" />
                    </g>
                  ))}
                </g>
              </svg>
              <span className="porto-card">
                <img className="porto-flower" src="/images/sf-tag.webp" alt="" draggable="false" />
                <span className="porto-eye" aria-hidden="true" />
                <span className="porto-body">
                  <span className="porto-no">0{i + 1}</span>
                  <h3>{clean(f.name)}</h3>
                  <ul>{f.kids.map((k) => <li key={k.slug}>{clean(k.name)}</li>)}</ul>
                  <span className="porto-go">{en ? "Open folder" : "Buka folder"} ↗</span>
                </span>
              </span>
            </Link>
          </div>
        ))}
        <svg className="porto-knot" viewBox="0 0 60 60" aria-hidden="true">
          <ellipse cx="32" cy="46" rx="14" ry="5" fill="rgba(0,0,0,.45)" />
          <path d="M26 36 L30 52 L34 36 Z" fill="#9aa0a8" /><path d="M30 36 L30 52 L34 36 Z" fill="#6a7078" />
          <circle cx="30" cy="26" r="17" fill="url(#pin-g)" />
          <ellipse cx="24" cy="18" rx="6.5" ry="4" fill="#fff" opacity=".55" transform="rotate(-30 24 18)" />
          <circle cx="30" cy="26" r="17" fill="none" stroke="#8a6200" strokeWidth="1" opacity=".6" />
        </svg>
      </motion.div>

      <div className="archive-actions">
        <Link to="/projects" className="btn primary-btn">{en ? "View All Projects" : "Lihat Semua Proyek"} ↗</Link>
      </div>
    </section>
  );
}
