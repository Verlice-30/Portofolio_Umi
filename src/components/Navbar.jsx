import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useLang, LangSwitch } from "../i18n.jsx";

const links = [
  ["home", { en: "Home", id: "Beranda" }],
  ["about", { en: "About", id: "Tentang" }],
  ["skills", { en: "Skills", id: "Keahlian" }],
  ["experience", { en: "Experience", id: "Pengalaman" }],
];

export default function Navbar() {
  const { pathname } = useLocation();
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("home");
  const isHome = pathname === "/";
  const isDetail = pathname.startsWith("/projects/") && pathname.length > 10;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (!isHome) return;
      let cur = "home";
      document.querySelectorAll("main section[id]").forEach((s) => {
        if (window.scrollY >= s.offsetTop - 180) cur = s.id;
      });
      setCurrent(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const close = () => setOpen(false);

  return (
    <motion.header
      className={`navbar ${scrolled ? "scrolled" : ""}`}
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <Link to="/" className="logo">
        {isHome ? "Umi Nur Jannahtillah" : "UMI"}<span>.</span>
      </Link>

      {isDetail ? (
        <div className="nav-detail-right">
          <LangSwitch />
          <Link to="/projects" className="back-link" style={{ margin: 0 }}>{lang === "en" ? "← BACK TO PROJECTS" : "← KEMBALI KE PROYEK"}</Link>
        </div>
      ) : (
        <>
          <LangSwitch />
          <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={open}
            onClick={() => setOpen(!open)}>{open ? "✕" : "☰"}</button>

          <nav className={`nav-links ${open ? "active" : ""}`}>
            {links.map(([l, label]) => (
              <Link key={l} to={`/#${l}`} onClick={close}
                className={isHome && current === l ? "active" : ""}>
                {t(label)}
              </Link>
            ))}
            <Link to="/projects" onClick={close} className={`project-link ${pathname === "/projects" ? "active" : ""}`}>
              {lang === "en" ? "Projects" : "Proyek"} ↗
            </Link>
            <Link to="/#contact" onClick={close}>{lang === "en" ? "Contact" : "Kontak"}</Link>
          </nav>
        </>
      )}
    </motion.header>
  );
}
