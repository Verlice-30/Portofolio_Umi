import { createContext, useContext, useEffect, useState } from "react";

// Bahasa default: Inggris. Pengunjung bisa ganti ke Indonesia lewat tombol EN | ID di navbar.
const LangContext = createContext({ lang: "en", setLang: () => {}, t: (v) => v });

const STORAGE_KEY = "umi-portfolio-lang";

function readSaved() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "id" || v === "en" ? v : "en";
  } catch {
    return "en";
  }
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readSaved);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (v) => {
    setLangState(v);
    try { localStorage.setItem(STORAGE_KEY, v); } catch { /* abaikan */ }
  };

  // t({ en, id }) -> teks sesuai bahasa; string biasa dikembalikan apa adanya
  const t = (v) => (v && typeof v === "object" && "en" in v ? v[lang] ?? v.en : v);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Language / Bahasa">
      {["en", "id"].map((l) => (
        <button key={l} type="button" className={lang === l ? "active" : ""}
          aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// Terjemahan teks proyek (judul kategori, peran, jenis proyek) ke Bahasa Indonesia.
// Teks yang tidak ada di sini tetap tampil apa adanya.
const PROJECT_ID = {
  // label & tag
  "DESIGN": "DESAIN",
  "BRANDING": "BRANDING",
  "DIGITAL ART": "SENI DIGITAL",
  "TYPOGRAPHY": "TIPOGRAFI",
  "PACKAGING": "KEMASAN",
  "GAME DESIGN": "DESAIN GAME",
  "ILLUSTRATION": "ILUSTRASI",
  "COMIC": "KOMIK",
  "TRADITIONAL ART": "SENI TRADISIONAL",
  // jenis proyek
  "Board Game Design": "Desain Board Game",
  "Character / Branding Design": "Desain Karakter / Branding",
  "Brand Identity Guideline": "Panduan Identitas Merek",
  "Digital Composition": "Komposisi Digital",
  "Typography Design": "Desain Tipografi",
  "Label Design": "Desain Label",
  "Game Design Project": "Proyek Desain Game",
  "Illustration Project": "Proyek Ilustrasi",
  "Comic Project": "Proyek Komik",
  "27 Artwork Collections": "Koleksi 27 Karya",
  "Traditional Illustration": "Ilustrasi Tradisional",
  "A collection of 27 traditional artworks.": "Kumpulan 27 karya seni tradisional.",
  // peran
  "Designer": "Desainer",
  "Graphic Designer": "Desainer Grafis",
  "Illustrator": "Ilustrator",
  "Comic Artist": "Komikus",
  "Artist": "Seniman",
  // judul
  "Design Mascot Eiyo Skin": "Desain Maskot Eiyo Skin",
  "Cerita Gambar": "Cerita Gambar",
  "Traditional Artwork": "Karya Tradisional",
};

export function useProjectText() {
  const { lang } = useLang();
  return (s) => (lang === "id" ? PROJECT_ID[s] ?? s : s);
}
