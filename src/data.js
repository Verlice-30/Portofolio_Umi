export const skills = [
  ["Illustration", "Mengembangkan ilustrasi dengan berbagai art style."],
  ["Comic Art", "Membuat cerita, sketsa, storyboard, dan komik."],
  ["Graphic Design", "Logo, branding, layout, katalog, dan desain publikasi."],
  ["Character Design", "Riset referensi, sketsa, revisi, dan finishing karakter."],
];

export const softSkills = ["Creative", "Teamwork", "Time Management", "Discipline", "Adaptability"];

export const experience = [
  ["2026", "Graphics Designer", "ShoePolice", "Membuat postingan feeds Instagram di akun shoepolice_, femme_police, nspproject."],
  ["2025 — 2026", "Lineart Assistant", "Webtoon Official", "Melakukan lineart dari sketsa kasar, merapikan lineart, serta menambahkan atau memperbaiki aset gambar."],
  ["2025 — 2026", "Comic Artist, Illustrator & Graphic Designer", "Mizan Publishing — Internship", "Membuat komik strip untuk feed Instagram KKPK, komik buku KKPK, ilustrasi wallpaper, dan menyusun katalog buku Mizan."],
  ["2024 — 2025", "Author – Please Take Me!", "Webtoon Canvas", "Membuat cerita, sketsa, aset, lineart, coloring, dan finishing."],
  ["2025", "Character Design", "Poppy Peach Studio", "Riset referensi karakter, sketsa, revisi, finishing, dan pembuatan aset rintangan."],
  ["2025", "Rebranding Projects Nanas Pemalang", "Poppy Peach Studio & Kiwari Studio", "Rebranding Koperasi Nanas Pemalang, termasuk logo, GSM, supergraphic, dan desain kemasan."],
  ["2025", "Rebranding Projects Jn Crepes", "Poppy Peach Studio & Kiwari Studio", "Rebranding Koperasi JN Crepes, termasuk logo, GSM, supergraphic, dan desain kemasan."],
  ["2024", "Cergam Remaja", "Kolaborasi Siar Sirah", "Membuat cerita, storyboard, desain karakter, dan layout buku."],
  ["2020 — 2021", "Graphic Design Internship", "Sky Line Printing", "Mendesain banner, spanduk, pamflet, brosur, undangan, dan kartu nama."],
];

export const categories = [
  ["all", "All Works"], ["boardgame", "Board Game"], ["design", "Design"],
  ["game", "Game"], ["ilustrasi", "Ilustrasi"], ["komik", "Komik"], ["tradisional", "Tradisional"],
];

// id = dipakai di URL (/projects/:id). cover = gambar kartu. prefix+count = gambar galeri detail.
const P = (id, cat, label, tag, title, sub, cover, prefix, count, extra = {}) => ({
  id, cat, label, tag, title, sub, cover, prefix, count,
  desc: extra.desc ?? `${sub}.`, type: extra.type ?? sub,
  year: "2025", role: extra.role ?? "Designer", video: extra.video,
});

export const projects = [
  P("math-survival-camp", "boardgame", "BOARD GAME", "BOARD GAME", "Math Survival Camp", "Board Game Design", "project-math-survival-camp.png", "math-survival-camp", 10),
  P("eiyo-skin", "design", "DESIGN", "DESIGN", "Design Mascot Eiyo Skin", "Character / Branding Design", "project-eiyo-skin.jpg", "eiyo-skin", 4, { role: "Graphic Designer" }),
  P("font-modular", "design", "DESIGN", "TYPOGRAPHY", "Font Modular", "Modular Typography", "project-font-modular.jpg", "font-modular", 8),
  P("graphic-standar-manual", "design", "DESIGN", "BRANDING", "Graphic Standar Manual", "Brand Identity Guideline", "project-graphic-standar-manual.jpg", "graphic-standar-manual", 19, { role: "Graphic Designer" }),
  P("nirmana-digital", "design", "DESIGN", "DIGITAL ART", "Nirmana Digital", "Digital Composition", "project-nirmana-digital.jpg", "nirmana-digital", 14),
  P("typography-siger", "design", "DESIGN", "TYPOGRAPHY", "Typography Siger", "Typography Design", "project-typography-siger.jpg", "typography-siger", 14),
  P("label-strip", "design", "DESIGN", "PACKAGING", "Label Strip", "Label Design", "project-label-strip.jpg", "label-strip", 1, { role: "Graphic Designer" }),
  P("nanas", "design", "DESIGN", "DESIGN", "Nanas", "Project Description", "project-design-07.jpg", "design-07", 1),
  P("expedition-quest", "game", "GAME", "GAME DESIGN", "Expedition Quest", "Game Design Project", "project-expedition-quest.jpg", "expedition-quest", 1, { video: "/videos/Gameplay.mp4" }),
  P("game-02", "game", "GAME", "GAME DESIGN", "Game 2", "Game Design Project", "project-game2.jpg", "game2", 1),
  P("ilustrasi-01", "ilustrasi", "ILLUSTRATION", "ILLUSTRATION", "Cerita Gambar", "Illustration Project", "project-cergam.jpg", "cergam", 8, { role: "Illustrator" }),
  P("ilustrasi-02", "ilustrasi", "ILLUSTRATION", "ILLUSTRATION", "Ilustrasi", "Illustration Project", "project-ilustrasi-02.jpg", "ilustrasi-02", 11, { role: "Illustrator" }),
  P("ilustrasi-03", "ilustrasi", "ILLUSTRATION", "ILLUSTRATION", "Ilustrasi 03", "Illustration Project", "project-ilustrasi-03.jpg", "ilustrasi-03", 1, { role: "Illustrator" }),
  P("komik-01", "komik", "COMIC", "COMIC", "Webtoon", "Comic Project", "project-komik-01.jpg", "webtoon", 6, { role: "Comic Artist" }),
  P("komik-02", "komik", "COMIC", "COMIC", "Komik 02", "Comic Project", "project-komik-02.jpg", "komik-02", 1, { role: "Comic Artist" }),
  P("tradisional", "tradisional", "TRADITIONAL ART", "TRADITIONAL ART", "Traditional Artwork", "27 Artwork Collections", "project-tradisional.jpg", "tradisional", 27, { role: "Artist", type: "Traditional Illustration", desc: "A collection of 27 traditional artworks." }),
];
