// Struktur folder PERSIS seperti folder "Porto" di Google Drive. Jangan diratakan: halaman Proyek menelusuri folder ini.
// n = nama folder, f = jumlah file langsung di folder itu (di Drive), c = sub-folder.
export const TREE = [{"n": "Desain, Branding", "f": 0, "c": [{"n": "Personal Project", "f": 0, "c": [{"n": "Design fashion", "f": 0, "c": []}, {"n": "Design makanan", "f": 0, "c": []}, {"n": "Design maskot eiyo skin", "f": 1, "c": []}, {"n": "Design skincare & kecantikan", "f": 0, "c": []}, {"n": "NIRMANA 3D", "f": 1, "c": []}]}, {"n": "Rebranding", "f": 0, "c": [{"n": "Rebranding JN creps", "f": 0, "c": [{"n": "GSM JN Crepes", "f": 27, "c": []}, {"n": "Postingan", "f": 16, "c": []}]}, {"n": "Rebranding Koperasi Nanas Nadulang Pemalang", "f": 1, "c": [{"n": "GSM Koperasi Nanas Nadulang Pemalang", "f": 21, "c": []}]}, {"n": "Revisual Reventive", "f": 0, "c": [{"n": "GSM Katalog Reventive", "f": 12, "c": []}]}, {"n": "GSM RELOGO FPSD", "f": 1, "c": []}]}, {"n": "Thypography", "f": 0, "c": [{"n": "Fonto font", "f": 1, "c": [{"n": "Book", "f": 8, "c": []}]}, {"n": "Siger font", "f": 2, "c": [{"n": "Book", "f": 14, "c": []}]}]}]}, {"n": "Game", "f": 0, "c": [{"n": "Game", "f": 0, "c": [{"n": "Board Game Math Survival camp", "f": 0, "c": [{"n": "booklet", "f": 18, "c": []}, {"n": "Box", "f": 0, "c": [{"n": "board", "f": 2, "c": []}, {"n": "box bagian atas/tutup", "f": 7, "c": []}, {"n": "box bagian bawah", "f": 3, "c": []}, {"n": "box revisi", "f": 8, "c": []}]}, {"n": "box revisi", "f": 0, "c": []}, {"n": "Card", "f": 0, "c": [{"n": "card tambahan", "f": 5, "c": [{"n": "belakang", "f": 1, "c": []}]}, {"n": "gold card", "f": 30, "c": [{"n": "sisi belakang", "f": 1, "c": []}]}, {"n": "silver card", "f": 30, "c": [{"n": "sisi belakang", "f": 1, "c": []}]}]}, {"n": "Logo", "f": 1, "c": []}, {"n": "papan tulis", "f": 2, "c": []}, {"n": "pickdeck", "f": 1, "c": []}, {"n": "Pion", "f": 5, "c": []}, {"n": "poster", "f": 1, "c": []}, {"n": "Rule Book", "f": 2, "c": []}, {"n": "Standee", "f": 1, "c": []}, {"n": "sticker", "f": 11, "c": []}]}, {"n": "expedition Quest", "f": 22, "c": [{"n": "Asset", "f": 15, "c": []}]}]}]}, {"n": "Ilustrasi, Komik", "f": 0, "c": [{"n": "Buku cerita remaja", "f": 44, "c": []}, {"n": "Ilustrasi", "f": 13, "c": []}, {"n": "Komik", "f": 0, "c": [{"n": "Lineart Tiba-Tiba Indigo", "f": 0, "c": []}, {"n": "Mizan Pustaka", "f": 0, "c": []}, {"n": "Please Take Me!", "f": 6, "c": []}, {"n": "Tetanggaku", "f": 5, "c": []}]}, {"n": "Mizan Publishing", "f": 0, "c": []}, {"n": "Tradisional", "f": 27, "c": []}]}];

import PORTO from "./portoFiles.json";

const enc = (s) => encodeURI(s);
const pages = (dir, count) => Array.from({ length: count }, (_, i) => enc(`/portfolio/${dir}/${String(i + 1).padStart(2, "0")}.webp`));
const imgs = (prefix, count) => Array.from({ length: count }, (_, i) => `/images/${prefix}-${i + 1}.jpg`);
const DB = "Desain, Branding".replace(",", "");

// Isi tiap folder (kunci = jalur folder). book = buku yang bisa dibalik; gallery = gambar biasa; video = video.
export const CONTENT = {
  "Desain, Branding/Rebranding/GSM RELOGO FPSD": { book: { pages: imgs("graphic-standar-manual", 19), ratio: 16 / 9 } },
  "Desain, Branding/Personal Project/Design maskot eiyo skin": { gallery: imgs("eiyo-skin", 4) },
  "Desain, Branding/Personal Project/NIRMANA 3D": { gallery: imgs("nirmana-digital", 14) },
  "Desain, Branding/Rebranding/Rebranding JN creps/GSM JN Crepes": { book: { pages: pages(`${DB}/Rebranding/Rebranding JN creps/GSM JN Crepes`, 26), ratio: 16 / 9 } },
  "Desain, Branding/Rebranding/Rebranding Koperasi Nanas Nadulang Pemalang": { gallery: imgs("label-strip", 1) },
  "Desain, Branding/Rebranding/Rebranding Koperasi Nanas Nadulang Pemalang/GSM Koperasi Nanas Nadulang Pemalang": { book: { pages: pages(`${DB}/Rebranding/Rebranding Koperasi Nanas Nadulang Pemalang/GSM Koperasi Nanas Nadulang Pemalang`, 21), ratio: 16 / 9 } },
  "Desain, Branding/Rebranding/Revisual Reventive/GSM Katalog Reventive": { book: { pages: pages(`${DB}/Rebranding/Revisual Reventive/GSM Katalog Reventive`, 12), ratio: 16 / 9 } },
  "Desain, Branding/Thypography/Fonto font/Book": { book: { pages: ((a) => [...a.slice(0, -1), a[0]])(pages(`${DB}/Thypography/Fonto font/Book`, 8)), ratio: 16 / 9 } },
  "Desain, Branding/Thypography/Siger font/Book": { book: { pages: pages(`${DB}/Thypography/Siger font/Book`, 14), ratio: 16 / 9 } },
  "Game/Game/Board Game Math Survival camp": { gallery: imgs("math-survival-camp", 10).filter((_, i) => i !== 6 && i !== 9) },
  "Game/Game/Board Game Math Survival camp/booklet": { book: { pages: pages("Game/Game/Board Game Math Survival camp/booklet", 18), ratio: 2481 / 1749 } },
  "Game/Game/expedition Quest": { gallery: imgs("expedition-quest", 1), video: "/videos/Gameplay.mp4" },
  // 44 halaman, urut sesuai nama file di Drive (1.png - 44.png). Rasio = ukuran asli file.
  "Ilustrasi, Komik/Buku cerita remaja": { book: { pages: pages("Ilustrasi Komik/Buku cerita remaja", 44), ratio: 1273 / 2001 } },
  // Tanpa "Green Chemistry" (interim #11); semua gambar lain dari Drive + 2 ilustrasi interim yang belum ada di Drive-import.
  "Ilustrasi, Komik/Ilustrasi": { scatter: true, gallery: pages("Ilustrasi Komik/Ilustrasi", 10) },
  "Ilustrasi, Komik/Komik/Please Take Me!": { gallery: imgs("webtoon", 6) },
  "Ilustrasi, Komik/Tradisional": { gallery: imgs("tradisional", 27) },
};

// File hasil impor dari Drive "Porto": dipakai kalau folder belum punya buku dan jumlahnya lebih banyak dari galeri sementara.
for (const [k, v] of Object.entries(PORTO)) {
  const cur = CONTENT[k];
  if (cur?.book) continue;
  if (cur?.scatter || (cur?.gallery?.length ?? 0) >= v.images.length) continue;
  CONTENT[k] = { ...(cur ?? {}), gallery: v.images.map(enc) };
}

// Postingan JN Crepes: tampil melayang seperti galeri Ilustrasi.
{
  const k = "Desain, Branding/Rebranding/Rebranding JN creps/Postingan";
  if (PORTO[k]) CONTENT[k] = { scatter: true, gallery: PORTO[k].images.map(enc) };
}

// Link folder Drive asli (kualitas penuh) untuk folder yang file-nya belum/tidak semuanya dimuat di web. Sub-folder ikut link induknya.
const D = (id) => `https://drive.google.com/drive/folders/${id}`;
export const DRIVE = {
  "Game/Game/Board Game Math Survival camp": D("1IX2LfsS2d7cFr8eyheBG6C8JKsJ3K8Jw"),
  "Game/Game/Board Game Math Survival camp/Card/gold card": D("1Nil3neCIQ0lOlVd5NAoHcD0eGrC_nxlU"),
  "Game/Game/Board Game Math Survival camp/Card/silver card": D("1iHazrII4btyl-8OjpdNHq2CH0eggzxA1"),
  "Game/Game/Board Game Math Survival camp/sticker": D("1XUYPAvZDYdZ38ZiDLPUPM1DFymd27eOY"),
  "Game/Game/expedition Quest": D("1_GjpJSPI8ofJhhGdfEaMQVScemCnZKjU"),
  "Ilustrasi, Komik/Buku cerita remaja": D("10FN3BO2ZEoUzp2Pwj3RQD4-rxpqklExI"),
  "Ilustrasi, Komik/Ilustrasi": D("1jRIGCl72dA-WfrPdrwNa0h4RnyvLebW9"),
};

export const slug = (s) => s.toLowerCase().replace(/&/g, "dan").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Susun pohon: tiap node punya path (nama), slug, content, dan cover (diambil dari isi atau turunannya).
function build(list, parent = [], pDrive = null) {
  return list.map((t) => {
    const path = [...parent, t.n];
    const content = CONTENT[path.join("/")] ?? null;
    const drive = DRIVE[path.join("/")] ?? pDrive;
    const kids = build(t.c, path, drive);
    const own = content?.book?.pages[0] ?? content?.gallery?.[0] ?? null;
    return { name: t.n, slug: slug(t.n), files: t.f, content, kids, drive, cover: own ?? kids.map((k) => k.cover).find(Boolean) ?? null,
      total: t.f + kids.reduce((a, k) => a + k.total, 0),
      shown: (content?.book?.pages.length ?? content?.gallery?.length ?? 0) + kids.reduce((a, k) => a + k.shown, 0) };
  });
}
export const ROOT = build(TREE);

export function find(slugs) {
  let list = ROOT, node = null; const trail = [];
  for (const s of slugs) {
    node = list.find((n) => n.slug === s);
    if (!node) return null;
    trail.push(node); list = node.kids;
  }
  return { node, trail };
}

// folder "pembungkus": tidak punya isi sendiri dan hanya berisi satu folder lagi -> dilewati, langsung ke dalamnya
export const isPass = (n) => !n.content && !n.files && n.kids.length === 1;
export function deepPath(node, parent = []) {
  const path = [...parent, node.slug];
  return isPass(node) ? deepPath(node.kids[0], path) : path;
}
