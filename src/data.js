// Teks dua bahasa ditulis sebagai { en: "...", id: "..." }.
export const skills = [
  ["Illustration", { en: "Developing illustrations across a wide range of art styles.", id: "Mengembangkan ilustrasi dengan berbagai art style." }],
  ["Comic Art", { en: "Creating stories, sketches, storyboards, and comics.", id: "Membuat cerita, sketsa, storyboard, dan komik." }],
  ["Graphic Design", { en: "Logos, branding, layouts, catalogs, and publication design.", id: "Logo, branding, layout, katalog, dan desain publikasi." }],
  ["Rebranding", { en: "Refreshing a brand's look: logo, colors, typography, and visual identity.", id: "Menyegarkan tampilan brand: logo, warna, tipografi, dan identitas visual." }],
];

export const softSkills = [
  { en: "Creative", id: "Kreatif" },
  { en: "Teamwork", id: "Kerja Tim" },
  { en: "Time Management", id: "Manajemen Waktu" },
  { en: "Discipline", id: "Disiplin" },
  { en: "Adaptability", id: "Adaptif" },
];

export const experience = [
  ["2026", "Graphic Designer", "ShoePolice",
    { en: "Created Instagram feed posts for the shoepolice_, femme_police, and nspproject accounts.",
      id: "Membuat postingan feeds Instagram di akun shoepolice_, femme_police, nspproject." }],
  ["2025 — 2026", "Lineart Assistant", "Webtoon Official",
    { en: "Turned rough sketches into clean lineart, refined lines, and added or fixed image assets.",
      id: "Melakukan lineart dari sketsa kasar, merapikan lineart, serta menambahkan atau memperbaiki aset gambar." }],
  ["2025 — 2026", "Comic Artist, Illustrator & Graphic Designer", "Mizan Publishing — Internship",
    { en: "Created comic strips for the KKPK Instagram feed, KKPK comic books, and wallpaper illustrations, and compiled Mizan's book catalog.",
      id: "Membuat komik strip untuk feed Instagram KKPK, komik buku KKPK, ilustrasi wallpaper, dan menyusun katalog buku Mizan." }],
  ["2024 — 2025", "Author – Please Take Me!", "Webtoon Canvas",
    { en: "Wrote the story and handled the sketches, assets, lineart, coloring, and finishing.",
      id: "Membuat cerita, sketsa, aset, lineart, coloring, dan finishing." }],
  ["2025", "Character Design", "Poppy Peach Studio",
    { en: "Researched character references, sketched, revised, finished characters, and created obstacle assets.",
      id: "Riset referensi karakter, sketsa, revisi, finishing, dan pembuatan aset rintangan." }],
  ["2025", { en: "Rebranding Project – Nanas Pemalang", id: "Rebranding Projects Nanas Pemalang" }, "Poppy Peach Studio & Kiwari Studio",
    { en: "Rebranded the Nanas Pemalang cooperative, including the logo, GSM, supergraphics, and packaging design.",
      id: "Rebranding Koperasi Nanas Pemalang, termasuk logo, GSM, supergraphic, dan desain kemasan." }],
  ["2025", { en: "Rebranding Project – JN Crepes", id: "Rebranding Projects Jn Crepes" }, "Poppy Peach Studio & Kiwari Studio",
    { en: "Rebranded the JN Crepes cooperative, including the logo, GSM, supergraphics, and packaging design.",
      id: "Rebranding Koperasi JN Crepes, termasuk logo, GSM, supergraphic, dan desain kemasan." }],
  ["2024", { en: "Teen Picture Comic (Cergam Remaja)", id: "Cergam Remaja" }, { en: "Siar Sirah Collaboration", id: "Kolaborasi Siar Sirah" },
    { en: "Wrote the story and created the storyboard, character designs, and book layout.",
      id: "Membuat cerita, storyboard, desain karakter, dan layout buku." }],
  ["2020 — 2021", "Graphic Design Internship", "Sky Line Printing",
    { en: "Designed banners, posters, pamphlets, brochures, invitations, and business cards.",
      id: "Mendesain banner, spanduk, pamflet, brosur, undangan, dan kartu nama." }],
];

export const categories = [
  ["all", { en: "All Works", id: "Semua Karya" }],
  ["boardgame", "Board Game"],
  ["design", { en: "Design", id: "Desain" }],
  ["game", "Game"],
  ["ilustrasi", { en: "Illustration", id: "Ilustrasi" }],
  ["komik", { en: "Comics", id: "Komik" }],
  ["tradisional", { en: "Traditional", id: "Tradisional" }],
];

// id = dipakai di URL (/projects/:id). cover = gambar kartu. prefix+count = gambar galeri detail.
// Buku yang bisa dibuka per lembar (komponen Flipbook). Folder mengikuti struktur folder di Google Drive "Porto".
const book = (title, dir, count, ratio = 16 / 9) =>
  ({ title, ratio, pages: Array.from({ length: count }, (_, i) => encodeURI(`${dir}/${String(i + 1).padStart(2, "0")}.webp`)) });
const DB = "/portfolio/Desain Branding";

const P = (id, cat, label, tag, title, sub, cover, prefix, count, extra = {}) => ({
  id, cat, label, tag, title, sub, cover, prefix, count, books: extra.books ?? [],
  desc: extra.desc, type: extra.type ?? sub,
  year: "2025", role: extra.role ?? "Designer", video: extra.video,
});

export const projects = [
  P("math-survival-camp", "boardgame", "BOARD GAME", "BOARD GAME", "Math Survival Camp", "Board Game Design", "project-math-survival-camp.png", "math-survival-camp", 10,
    { books: [book("Booklet", "/portfolio/Game/Game/Board Game Math Survival camp/booklet", 18, 2481 / 1749)] }),
  P("eiyo-skin", "design", "DESIGN", "DESIGN", "Design Mascot Eiyo Skin", "Character / Branding Design", "project-eiyo-skin.jpg", "eiyo-skin", 4, { role: "Graphic Designer" }),
  P("graphic-standar-manual", "design", "DESIGN", "BRANDING", "Graphic Standar Manual", "Brand Identity Guideline", "project-graphic-standar-manual.jpg", "graphic-standar-manual", 0,
    { role: "Graphic Designer", books: [{ title: "GSM RELOGO FPSD", ratio: 16 / 9,
      pages: Array.from({ length: 19 }, (_, i) => `/images/graphic-standar-manual-${i + 1}.jpg`) }] }),
  P("gsm-jn-crepes", "design", "DESIGN", "REBRANDING", "GSM JN Crepes", "Brand Identity Guideline", "project-gsm-jn-crepes.jpg", "", 0,
    { role: "Graphic Designer", books: [book("GSM JN Crepes", `${DB}/Rebranding/Rebranding JN creps/GSM JN Crepes`, 27)] }),
  P("gsm-koperasi-nanas", "design", "DESIGN", "REBRANDING", "GSM Koperasi Nanas Nadulang Pemalang", "Brand Identity Guideline", "project-gsm-koperasi-nanas.jpg", "", 0,
    { role: "Graphic Designer", books: [book("GSM Koperasi Nanas Nadulang Pemalang", `${DB}/Rebranding/Rebranding Koperasi Nanas Nadulang Pemalang/GSM Koperasi Nanas Nadulang Pemalang`, 21)] }),
  P("gsm-reventive", "design", "DESIGN", "REBRANDING", "GSM Katalog Reventive", "Revisual Catalog", "project-gsm-reventive.jpg", "", 0,
    { role: "Graphic Designer", books: [book("GSM Katalog Reventive", `${DB}/Rebranding/Revisual Reventive/GSM Katalog Reventive`, 12)] }),
  P("fonto-typography", "design", "DESIGN", "TYPOGRAPHY", "Typography Fonto", "Typography Design", "project-fonto-typography.jpg", "", 0,
    { books: [book("Book Fonto", `${DB}/Thypography/Fonto font/Book`, 8)] }),
  P("nirmana-digital", "design", "DESIGN", "DIGITAL ART", "Nirmana Digital", "Digital Composition", "project-nirmana-digital.jpg", "nirmana-digital", 14),
  P("typography-siger", "design", "DESIGN", "TYPOGRAPHY", "Typography Siger", "Typography Design", "project-typography-siger.jpg", "typography-siger", 0,
    { books: [book("Book Siger", `${DB}/Thypography/Siger font/Book`, 14)] }),
  P("label-strip", "design", "DESIGN", "PACKAGING", "Nanas Pemalang", "Label Design", "project-label-strip.jpg", "label-strip", 1, { role: "Graphic Designer" }),
  P("expedition-quest", "game", "GAME", "GAME DESIGN", "Expedition Quest", "Game Design Project", "project-expedition-quest.jpg", "expedition-quest", 1, { video: "/videos/Gameplay.mp4" }),
  P("ilustrasi-01", "ilustrasi", "ILLUSTRATION", "ILLUSTRATION", "Cerita Gambar", "Illustration Project", "project-cergam.jpg", "cergam", 8, { role: "Illustrator" }),
  P("ilustrasi-02", "ilustrasi", "ILLUSTRATION", "ILLUSTRATION", "Ilustrasi", "Illustration Project", "project-ilustrasi-02.jpg", "ilustrasi-02", 11, { role: "Illustrator" }),
  P("komik-01", "komik", "COMIC", "COMIC", "Webtoon", "Comic Project", "project-komik-01.jpg", "webtoon", 6, { role: "Comic Artist" }),
  P("tradisional", "tradisional", "TRADITIONAL ART", "TRADITIONAL ART", "Traditional Artwork", "27 Artwork Collections", "project-tradisional.jpg", "tradisional", 27, { role: "Artist", type: "Traditional Illustration", desc: "A collection of 27 traditional artworks." }),
];

// Galeri "Visual Archive" di halaman utama. [nama file, kategori EN, kategori ID, lebar, tinggi thumbnail]
// File ada di public/images/archive/: <nama>-thumb.jpg (kecil) dan <nama>.jpg (besar, untuk lightbox).
export const archive = [
  ["ilustrasi-02-7", "Illustration", "Ilustrasi", 640, 905],
  ["cergam-3", "Picture Book", "Cerita Bergambar", 640, 453],
  ["tradisional-20", "Traditional", "Tradisional", 640, 480],
  ["typography-siger-11", "Typography", "Tipografi", 640, 360],
  ["ilustrasi-02-1", "Illustration", "Ilustrasi", 640, 800],
  ["math-survival-camp-1", "Board Game", "Board Game", 640, 640],
  ["ilustrasi-02-10", "Illustration", "Ilustrasi", 640, 905],
  ["webtoon-6", "Comic", "Komik", 640, 1138],
  ["graphic-standar-manual-14", "Branding", "Branding", 640, 360],
  ["ilustrasi-02-4", "Illustration", "Ilustrasi", 640, 412],
  ["cergam-1", "Picture Book", "Cerita Bergambar", 640, 453],
  ["ilustrasi-02-8", "Illustration", "Ilustrasi", 640, 905],
  ["tradisional-21", "Traditional", "Tradisional", 640, 853],
  ["font-modular-2", "Typography", "Tipografi", 640, 360],
  ["ilustrasi-02-5", "Illustration", "Ilustrasi", 640, 905],
  ["eiyo-skin-2", "Mascot Design", "Desain Maskot", 640, 360],
  ["ilustrasi-02-11", "Illustration", "Ilustrasi", 640, 1011],
  ["nirmana-digital-5", "Digital Art", "Seni Digital", 640, 360],
  ["ilustrasi-02-6", "Illustration", "Ilustrasi", 640, 1138],
  ["cergam-4", "Picture Book", "Cerita Bergambar", 640, 453],
  ["math-survival-camp-3", "Character Design", "Desain Karakter", 640, 452],
  ["ilustrasi-02-3", "Illustration", "Ilustrasi", 640, 905],
  ["typography-siger-10", "Packaging", "Kemasan", 640, 360],
  ["tradisional-27", "Traditional", "Tradisional", 640, 853],
  ["ilustrasi-02-2", "Illustration", "Ilustrasi", 640, 800],
  ["graphic-standar-manual-16", "Branding", "Branding", 640, 360],
  ["ilustrasi-02-9", "Illustration", "Ilustrasi", 640, 853],
  ["tradisional-8", "Traditional", "Tradisional", 640, 480],
];
