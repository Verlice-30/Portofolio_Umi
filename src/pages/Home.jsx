import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Reveal from "../components/Reveal.jsx";
import PixelField from "../components/PixelField.jsx";
import { skills, softSkills, experience } from "../data.js";
import { useLang } from "../i18n.jsx";
import SpiderWeb from "../components/SpiderWeb.jsx";
import VisualArchive from "../components/VisualArchive.jsx";
import SoftwareCards from "../components/SoftwareCards.jsx";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } } };
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};
const MotionLink = motion(Link);

export default function Home() {
  const { hash } = useLocation();
  const { lang, t } = useLang();
  const en = lang === "en";

  // datang dari halaman lain dengan #section
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 100);
  }, []); // eslint-disable-line

  return (
    <main>
      <SpiderWeb />
      {/* HERO */}
      <section className="hero section" id="home">
        <PixelField /> 
        <motion.div className="hero-content" variants={container} initial="hidden" animate="show">
          <motion.p variants={item} className="eyebrow">{en ? "GRAPHIC DESIGNER / ILLUSTRATOR / COMIC ARTIST" : "DESAINER GRAFIS / ILUSTRATOR / KOMIKUS"}</motion.p>
          <motion.h1 variants={item} className="hero-title">{en ? "Portfolio" : "Portofolio"}<span className="hero-sub">{en ? "Graphic Design & Illustration." : "Desain Grafis & Ilustrasi."}</span></motion.h1>
          <motion.p variants={item} className="hero-description">
            {en
              ? "Hi! I'm Umi Nur Jannahtillah, an illustrator, comic artist, and graphic designer who loves exploring creativity through visuals and a wide range of art styles."
              : "Halo! Saya Umi Nur Jannahtillah. Seorang ilustrator, komikus, dan desainer grafis yang senang mengeksplorasi kreativitas melalui visual dan berbagai art style."}
          </motion.p>
          <motion.div variants={item} className="hero-buttons">
            <MotionLink to="/projects" className="btn primary-btn" whileTap={{ scale: 0.96 }}>{en ? "Explore My Works" : "Lihat Karya Saya"} ↗</MotionLink>
            <motion.a href="#about" className="btn secondary-btn" whileHover={{ y: -4 }} whileTap={{ scale: 0.96 }}>{en ? "About Me" : "Tentang Saya"}</motion.a>
          </motion.div>
          <motion.div variants={item} className="hero-caption">
            <span>{en ? "BASED IN BANDUNG, INDONESIA" : "BERDOMISILI DI BANDUNG, INDONESIA"}</span>
            <span>{en ? "AVAILABLE FOR CREATIVE COLLABORATION" : "TERBUKA UNTUK KOLABORASI KREATIF"}</span>
          </motion.div>
          <motion.p variants={item} className="spider-hint">
            <span className="hint-desk">{en ? "Psst, there's a spider here. Click to make it jump, press Delete or " : "Psst, ada laba-laba di sini. Klik biar dia lompat, tekan Delete atau "}</span>
            <span className="hint-mob">{en ? "Psst, there's a spider here. " : "Psst, ada laba-laba di sini. "}</span>
            <button type="button" onClick={() => window.dispatchEvent(new Event("spider:clear"))}>
              {en ? "clear the webs" : "hapus benangnya"}
            </button>
            <span className="hint-desk">{en ? "." : "."}</span>
          </motion.p>
        </motion.div>

        <motion.div className="hero-visual"
          initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: "easeOut" }}>
          <motion.div animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}>
            <div className="profile-frame">
              <img src="/images/profile.jpeg" alt="Umi Nur Jannahtillah" className="profile-image" />
            </div>
          </motion.div>
          <motion.div className="floating-label"
            initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.6 }}>
            <motion.span className="red-dot" animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} />
            {en ? "CREATIVE PORTFOLIO" : "PORTOFOLIO KREATIF"}
          </motion.div>
          <div className="hero-number">01 — 06</div>
        </motion.div>
      </section>

      {/* ABOUT */}
      <section className="section about" id="about">
        <Reveal className="section-heading">
          <p className="eyebrow">01 / {en ? "ABOUT ME" : "TENTANG SAYA"}</p>
          <h2>{en ? "A little bit " : "Sedikit "}<span>{en ? "about me." : "tentang saya."}</span></h2>
        </Reveal>
        <Reveal>
          <div className="about-grid">
            <div className="about-main">
              <p className="large-text">{en ? "I turn ideas into visual stories through illustration, design, and creativity." : "Saya mengubah ide menjadi cerita visual melalui ilustrasi, desain, dan kreativitas."}</p>
              <p className="body-text">{en ? "I'm an illustrator, comic artist, and graphic designer. I adapt easily to new environments and to a wide variety of illustration styles." : "Saya adalah seorang ilustrator, komikus, dan desainer grafis. Saya memiliki kemampuan beradaptasi dengan lingkungan maupun berbagai art style ilustrasi."}</p>
              <p className="body-text">{en ? "I solve problems through illustration and design, work well both in a team and independently, and manage my time effectively." : "Saya mampu memecahkan masalah menggunakan ilustrasi dan desain, bekerja secara tim maupun personal, serta mengelola waktu dengan baik."}</p>
            </div>
            <div className="about-details">
              {[
                [en ? "NAME" : "NAMA", "Umi Nur Jannahtillah"],
                [en ? "EDUCATION" : "PENDIDIKAN", "Universitas Pendidikan Indonesia", "2022 — 2026"],
                [en ? "LOCATION" : "LOKASI", "Bandung, Indonesia"],
                [en ? "FIELD" : "BIDANG", en ? "Illustration & Graphic Design" : "Ilustrasi & Desain Grafis"],
              ].map(([label, value, note], i) => (
                <motion.div key={i} className="detail-item"
                  initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12, duration: 0.5 }}>
                  <span>{label}</span>
                  <h3>{value}</h3>
                  {note && <p>{note}</p>}
                </motion.div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* SKILLS */}
      <section className="section skills" id="skills">
        <Reveal className="section-heading">
          <p className="eyebrow">02 / {en ? "WHAT I DO" : "KEAHLIAN"}</p>
          <h2>{en ? "Creative " : "Keahlian "}<span>{en ? "Expertise." : "Kreatif."}</span></h2>
        </Reveal>
        <div className="skills-grid">
          {skills.map(([title, desc], i) => (
            <Reveal key={title} delay={i * 0.1}>
              <div className="skill-card">
                <span className="skill-number">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{t(desc)}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="soft-skills">
          {softSkills.map((s, i) => (
            <motion.span key={s.en}
              initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3, borderColor: "#e5252a", color: "#fff" }}>
              {t(s)}
            </motion.span>
          ))}
        </div>
      </section>

      {/* SOFTWARE */}
      <SoftwareCards />

      {/* VISUAL ARCHIVE */}
      <VisualArchive />

      {/* EXPERIENCE */}
      <section className="section experience" id="experience">
        <Reveal className="section-heading">
          <p className="eyebrow">05 / {en ? "MY JOURNEY" : "PERJALANAN SAYA"}</p>
          <h2>{en ? "Experience & " : "Pengalaman & "}<span>{en ? "Education." : "Pendidikan."}</span></h2>
        </Reveal>
        <div className="timeline">
          {experience.map(([date, role, place, text], i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6 }}>
              <div className="timeline-item">
                <span className="timeline-date">{date}</span>
                <div>
                  <h3>{t(role)}</h3>
                  <h4>{t(place)}</h4>
                  <p>{t(text)}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <Reveal>
          <div className="education-box">
            <p className="eyebrow">{en ? "EDUCATION" : "PENDIDIKAN"}</p>
            <h3>Universitas Pendidikan Indonesia</h3>
            <p className="edu-major">{en ? "Bachelor of Visual Communication Design" : "S1 Desain Komunikasi Visual"}</p>
            <p>2022 — 2026</p>
            <p className="edu-gpa">{en ? "GPA 3.87" : "IPK 3,87"} <span>{en ? "Cum Laude" : "Cumlaude"}</span></p>
            <div className="education-divider" />
            <h3>SMK Negeri 03 Bengkulu Utara</h3>
            <p className="edu-major">Multimedia</p>
            <p>2020 — 2021</p>
          </div>
        </Reveal>
      </section>

      {/* CONTACT */}
      <section className="section contact" id="contact">
        <Reveal>
          <p className="eyebrow">06 / {en ? "GET IN TOUCH" : "HUBUNGI SAYA"}</p>
          <h2>{en ? "Let's create" : "Mari berkarya"}<br /><span>{en ? "something together." : "bersama."}</span></h2>
          <p>{en ? "Have an idea or want to collaborate? Let's make something great together." : "Punya ide atau ingin berkolaborasi? Mari kita buat sesuatu yang menarik."}</p>
          <motion.a href={`https://wa.me/6281539864547?text=${encodeURIComponent(en ? "Hi Umi, I saw your portfolio and would love to talk about a collaboration." : "Halo Umi, saya lihat portofolio kamu dan ingin ngobrol soal kolaborasi.")}`}
            target="_blank" rel="noopener noreferrer" className="btn primary-btn"
            animate={{ boxShadow: ["0 0 0 0 rgba(37,229,224,.4)", "0 0 0 18px rgba(37,229,224,0)"] }}
            transition={{ repeat: Infinity, duration: 1.8 }}>
            {en ? "Let's Talk" : "Yuk Ngobrol"} ↗
          </motion.a>
          <div className="contact-info">
            <a href="mailto:Bublupblup@gmail.com">Bublupblup@gmail.com</a>
            <a href="https://www.instagram.com/bubicart/" target="_blank" rel="noopener noreferrer">IG : Bubicart</a>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
