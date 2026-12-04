import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Reveal from "../components/Reveal.jsx";
import PixelField from "../components/PixelField.jsx";
import { skills, softSkills, experience } from "../data.js";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } } };
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};
const MotionLink = motion(Link);

export default function Home() {
  const { hash } = useLocation();

  // datang dari halaman lain dengan #section
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 100);
  }, []); // eslint-disable-line

  return (
    <main>
      {/* HERO */}
      <section className="hero section" id="home">
        <PixelField /> 
        <motion.div className="hero-content" variants={container} initial="hidden" animate="show">
          <motion.p variants={item} className="eyebrow">GRAPHIC DESIGNER / ILLUSTRATOR / COMIC ARTIST</motion.p>
          <motion.h1 variants={item}>Creating<br /><span>Visual Stories.</span></motion.h1>
          <motion.p variants={item} className="hero-description">
            Halo! Saya Umi Nur Jannahtillah. Seorang ilustrator, komikus, dan desainer grafis
            yang senang mengeksplorasi kreativitas melalui visual dan berbagai art style.
          </motion.p>
          <motion.div variants={item} className="hero-buttons">
            <MotionLink to="/projects" className="btn primary-btn" whileTap={{ scale: 0.96 }}>Explore My Works ↗</MotionLink>
            <motion.a href="#about" className="btn secondary-btn" whileHover={{ y: -4 }} whileTap={{ scale: 0.96 }}>About Me</motion.a>
          </motion.div>
          <motion.div variants={item} className="hero-caption">
            <span>BASED IN BANDUNG, INDONESIA</span>
            <span>AVAILABLE FOR CREATIVE COLLABORATION</span>
          </motion.div>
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
            CREATIVE PORTFOLIO
          </motion.div>
          <div className="hero-number">01 — 06</div>
        </motion.div>
      </section>

      {/* ABOUT */}
      <section className="section about" id="about">
        <Reveal className="section-heading">
          <p className="eyebrow">01 / ABOUT ME</p>
          <h2>A little bit <span>about me.</span></h2>
        </Reveal>
        <Reveal>
          <div className="about-grid">
            <div className="about-main">
              <p className="large-text">I turn ideas into visual stories through illustration, design, and creativity.</p>
              <p className="body-text">Saya adalah seorang ilustrator, komikus, dan desainer grafis. Saya memiliki kemampuan beradaptasi dengan lingkungan maupun berbagai art style ilustrasi.</p>
              <p className="body-text">Saya mampu memecahkan masalah menggunakan ilustrasi dan desain, bekerja secara tim maupun personal, serta mengelola waktu dengan baik.</p>
            </div>
            <div className="about-details">
              {[
                ["NAME", "Umi Nur Jannahtillah"],
                ["EDUCATION", "Universitas Pendidikan Indonesia", "2022 — 2026"],
                ["LOCATION", "Bandung, Indonesia"],
                ["FIELD", "Illustration & Graphic Design"],
              ].map(([label, value, note], i) => (
                <motion.div key={label} className="detail-item"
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
          <p className="eyebrow">02 / WHAT I DO</p>
          <h2>Creative <span>Expertise.</span></h2>
        </Reveal>
        <div className="skills-grid">
          {skills.map(([title, desc], i) => (
            <Reveal key={title} delay={i * 0.1}>
              <div className="skill-card">
                <span className="skill-number">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="soft-skills">
          {softSkills.map((s, i) => (
            <motion.span key={s}
              initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3, borderColor: "#e5252a", color: "#fff" }}>
              {s}
            </motion.span>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="section experience" id="experience">
        <Reveal className="section-heading">
          <p className="eyebrow">03 / MY JOURNEY</p>
          <h2>Experience & <span>Education.</span></h2>
        </Reveal>
        <div className="timeline">
          {experience.map(([date, role, place, text], i) => (
            <motion.div key={role + i}
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6 }}>
              <div className="timeline-item">
                <span className="timeline-date">{date}</span>
                <div>
                  <h3>{role}</h3>
                  <h4>{place}</h4>
                  <p>{text}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <Reveal>
          <div className="education-box">
            <p className="eyebrow">EDUCATION</p>
            <h3>Universitas Pendidikan Indonesia</h3>
            <p className="edu-major">S1 Desain Komunikasi Visual</p>
            <p>2022 — 2026</p>
            <p className="edu-gpa">IPK 3,87 <span>Cumlaude</span></p>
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
          <p className="eyebrow">04 / GET IN TOUCH</p>
          <h2>Let's create<br /><span>something together.</span></h2>
          <p>Punya ide atau ingin berkolaborasi? Mari kita buat sesuatu yang menarik.</p>
          <motion.a href="https://wa.me/6281539864547?text=Halo%20Umi%2C%20saya%20lihat%20portofolio%20kamu%20dan%20ingin%20ngobrol%20soal%20kolaborasi."
            target="_blank" rel="noopener noreferrer" className="btn primary-btn"
            animate={{ boxShadow: ["0 0 0 0 rgba(37,229,224,.4)", "0 0 0 18px rgba(37,229,224,0)"] }}
            transition={{ repeat: Infinity, duration: 1.8 }}>
            Let's Talk ↗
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
