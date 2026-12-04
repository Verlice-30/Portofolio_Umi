import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetail from "./pages/ProjectDetail.jsx";
import { useLang } from "./i18n.jsx";

const ease = [0.76, 0, 0.24, 1];

// Transisi: tirai merah menutup halaman lama, lalu terbuka ke atas menampilkan halaman baru
function Page({ children }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.45, ease: "easeOut" } }}
        exit={{ opacity: 0, y: -20, transition: { duration: 0.35 } }}
      >
        {children}
      </motion.div>

      {/* tirai gelap (menyusul) */}
      <motion.div className="curtain curtain-dark"
        initial={{ scaleY: 1, originY: 0 }}
        animate={{ scaleY: 0, originY: 0, transition: { duration: 0.7, delay: 0.22, ease } }}
        exit={{ scaleY: 1, originY: 1, transition: { duration: 0.55, delay: 0.08, ease } }}
      />
      {/* tirai merah (di depan) */}
      <motion.div className="curtain"
        initial={{ scaleY: 1, originY: 0 }}
        animate={{ scaleY: 0, originY: 0, transition: { duration: 0.7, delay: 0.1, ease } }}
        exit={{ scaleY: 1, originY: 1, transition: { duration: 0.55, ease } }}
      />
    </>
  );
}

export default function App() {
  const location = useLocation();
  const { lang } = useLang();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  // scroll ke #section kalau masih di halaman yang sama
  useEffect(() => {
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" });
  }, [location.hash]);

  return (
    <>
      <motion.div className="progress" style={{ scaleX }} />
      <Navbar />
      <AnimatePresence
        mode="wait"
        onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}
      >
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/projects" element={<Page><Projects /></Page>} />
          <Route path="/projects/:id" element={<Page><ProjectDetail /></Page>} />
        </Routes>
      </AnimatePresence>
      <Footer right={location.pathname === "/"
        ? (lang === "en" ? "WEBSITE DEVELOPED BY VERLICE." : "WEBSITE DIKEMBANGKAN OLEH VERLICE.")
        : (lang === "en" ? "CREATIVE PORTFOLIO." : "PORTOFOLIO KREATIF.")} />
    </>
  );
}
