// Struktur folder PERSIS seperti folder "Porto" di Google Drive. Jangan diratakan: halaman Proyek menelusuri folder ini.
// n = nama folder, f = jumlah file langsung di folder itu (di Drive), c = sub-folder.
export const TREE = [{"n": "Desain, Branding", "f": 0, "c": [{"n": "Personal Project", "f": 0, "c": [{"n": "Design fashion", "f": 0, "c": []}, {"n": "Design makanan", "f": 0, "c": []}, {"n": "Design maskot eiyo skin", "f": 1, "c": []}, {"n": "Design skincare & kecantikan", "f": 0, "c": []}, {"n": "NIRMANA 3D", "f": 1, "c": []}]}, {"n": "Rebranding", "f": 0, "c": [{"n": "Rebranding JN creps", "f": 0, "c": [{"n": "GSM JN Crepes", "f": 27, "c": []}, {"n": "Postingan", "f": 16, "c": []}]}, {"n": "Rebranding Koperasi Nanas Nadulang Pemalang", "f": 1, "c": [{"n": "GSM Koperasi Nanas Nadulang Pemalang", "f": 21, "c": []}]}, {"n": "Revisual Reventive", "f": 0, "c": [{"n": "GSM Katalog Reventive", "f": 12, "c": []}]}, {"n": "GSM RELOGO FPSD", "f": 1, "c": []}]}, {"n": "Thypography", "f": 0, "c": [{"n": "Fonto font", "f": 1, "c": [{"n": "Book", "f": 8, "c": []}]}, {"n": "Siger font", "f": 2, "c": [{"n": "Book", "f": 14, "c": []}]}]}]}, {"n": "Game", "f": 0, "c": [{"n": "Game", "f": 0, "c": [{"n": "Board Game Math Survival camp", "f": 0, "c": [{"n": "Box", "f": 0, "c": []}, {"n": "board", "f": 2, "c": []}, {"n": "Card", "f": 0, "c": [{"n": "card tambahan", "f": 6, "c": []}, {"n": "gold card", "f": 31, "c": []}, {"n": "silver card", "f": 31, "c": []}]}, {"n": "Pion", "f": 5, "c": []}, {"n": "Rule Book", "f": 2, "c": []}, {"n": "Booklet", "f": 0, "c": [{"n": "Booklet", "f": 18, "c": []}]}]}, {"n": "expedition Quest", "f": 58, "c": [{"n": "Asset", "f": 15, "c": []}, {"n": "Design Character", "f": 21, "c": []}]}]}]}, {"n": "Ilustrasi, Komik", "f": 0, "c": [{"n": "Buku cerita remaja", "f": 44, "c": []}, {"n": "Cergam Ello and a Wizard", "f": 8, "c": []}, {"n": "Ilustrasi", "f": 13, "c": []}, {"n": "Komik", "f": 0, "c": [{"n": "Lineart Tiba-Tiba Indigo", "f": 3, "c": []}, {"n": "Please Take Me!", "f": 6, "c": []}, {"n": "Tetanggaku", "f": 1, "c": []}]}, {"n": "Mizan Publishing", "f": 0, "c": [{"n": "komik cetak KKPK", "f": 0, "c": [{"n": "Aku Bukan Anak Penakut", "f": 15, "c": []}, {"n": "Gara-gara Squishy", "f": 15, "c": []}, {"n": "Super Camp", "f": 15, "c": []}, {"n": "Friendship", "f": 10, "c": []}]}, {"n": "komik strip KKPK", "f": 0, "c": [{"n": "Topi", "f": 5, "c": []}, {"n": "Terlambat", "f": 5, "c": []}, {"n": "Jurus melawan pocong", "f": 5, "c": []}, {"n": "Kuliner", "f": 5, "c": []}, {"n": "Semak bergerak", "f": 5, "c": []}, {"n": "Skincare palsu", "f": 5, "c": []}, {"n": "Ayam warna warni", "f": 5, "c": []}]}, {"n": "Ilustrasi sampul buku", "f": 3, "c": []}]}, {"n": "Tradisional", "f": 27, "c": []}]}];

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
  "Game/Game/Board Game Math Survival camp/Card/gold card": { cards3d: true, gallery: pages("Game/Game/Board Game Math Survival camp/Card/gold card", 31) },
  "Game/Game/Board Game Math Survival camp/Card/silver card": { cards3d: true, gallery: pages("Game/Game/Board Game Math Survival camp/Card/silver card", 31) },
  "Game/Game/Board Game Math Survival camp/Card/card tambahan": { cards3d: true, gallery: pages("Game/Game/Board Game Math Survival camp/Card/card tambahan", 6) },
  "Game/Game/Board Game Math Survival camp/Pion": { stack: true, ratio: 1400 / 990, gallery: pages("Game/Game/Board Game Math Survival camp/Pion", 5) },
  "Game/Game/Board Game Math Survival camp/Booklet/Booklet": { book: { pages: pages("Game/Game/Board Game Math Survival camp/booklet", 18), ratio: 1600 / 1128 } },
  "Game/Game/Board Game Math Survival camp/Rule Book": { gallery: pages("Game/Game/Board Game Math Survival camp/Rule Book", 2), rulebook: { base: enc("/portfolio/Game/Game/Board Game Math Survival camp/Rule Book/3d") } },
  "Game/Game/Board Game Math Survival camp/Box": { model: { w: 1, h: 1, d: 827 / 2962, edge: "#2f4a1f", start: { rx: 38, ry: -35 }, fit: 1.05, faces: { front: enc("/portfolio/Game/Game/Board Game Math Survival camp/Box/3d/atas.webp"), back: enc("/portfolio/Game/Game/Board Game Math Survival camp/Box/3d/bawah.webp"), left: enc("/portfolio/Game/Game/Board Game Math Survival camp/Box/3d/kiri.webp"), right: enc("/portfolio/Game/Game/Board Game Math Survival camp/Box/3d/kanan.webp"), up: enc("/portfolio/Game/Game/Board Game Math Survival camp/Box/3d/belakang.webp"), down: enc("/portfolio/Game/Game/Board Game Math Survival camp/Box/3d/depan.webp") } } },
  "Game/Game/Board Game Math Survival camp/board": { gallery: pages("Game/Game/Board Game Math Survival camp/Box/board", 2),
    // papan 5 mm (asumsi sisi 40 cm → tebal 1,25% dari sisi)
    model: { w: 1, h: 1, d: 0.0125, fit: 1.2, edge: "#2c2418", start: { rx: 58, ry: -32 }, faces: { front: pages("Game/Game/Board Game Math Survival camp/Box/board", 2)[0], back: pages("Game/Game/Board Game Math Survival camp/Box/board", 2)[1] } } },
  "Game/Game/expedition Quest/Asset": { stack: true, ratio: 4 / 3, gallery: pages("Game/Game/expedition Quest/Asset", 15) },
  "Game/Game/expedition Quest/Design Character": { stack: true, ratio: 4 / 3, gallery: pages("Game/Game/expedition Quest/Design Character", 21) },
  "Game/Game/expedition Quest": {
    book: { pages: pages("Game/Game/expedition Quest/Artbook", 22), ratio: 16 / 9 },
    bookTitle: "Artbook",
    duo: [
      { title: "Asset", images: pages("Game/Game/expedition Quest/Asset", 15), ratio: 4 / 3 },
      { title: "Design Character", images: pages("Game/Game/expedition Quest/Design Character", 21), ratio: 4 / 3 },
    ],
    video: "/videos/Gameplay.mp4",
  },
  // 44 halaman, urut sesuai nama file di Drive (1.png - 44.png). Rasio = ukuran asli file.
  // Cergam "Ello and a Wizard" (Cergam fix.pdf, 8 halaman A4 landscape) jadi buku, sejajar Buku cerita remaja.
  "Ilustrasi, Komik/Cergam Ello and a Wizard": { book: { pages: pages("Ilustrasi Komik/Cergam Ello and a Wizard", 8), ratio: 841.92 / 595.5 } },
  "Ilustrasi, Komik/Buku cerita remaja": { book: { pages: pages("Ilustrasi Komik/Buku cerita remaja", 44), ratio: 1273 / 2001 } },
  // Tanpa "Green Chemistry" (interim #11); semua gambar lain dari Drive + 2 ilustrasi interim yang belum ada di Drive-import.
  "Ilustrasi, Komik/Ilustrasi": { scatter: true, gallery: (() => { const g = pages("Ilustrasi Komik/Ilustrasi", 11); return [g[10], ...g.slice(0, 10)]; })() },
  "Ilustrasi, Komik/Komik/Please Take Me!": { gallery: imgs("webtoon", 6), webtoon: {
    title: "Please Take Me!", creator: "Bubictheredpanda", verified: true, genres: ["Romantis", "Horor"], tone: "#ff3181", ink: "#fff",
    cover: "/images/webtoon-cover-ptm.webp", round: true, url: "https://www.webtoons.com/id/canvas/please-take-me/list?title_no=1020325", platform: "WEBTOON CANVAS",
    synopsis: "Lily, seorang gadis yang dari kecil tidak merasakan kebahagiaan di hidupnya. Namun pada suatu hari Lily akhirnya mendapatkan kebahagiaan di keluarga barunya. Pada ulang tahunnya yang ke 10 lily akan merayakan ulang tahunnya bersama keluarganya, namun sebuah kemalangan terjadi. Sebuah kecelakaan besar telah mengubah seluruh hidup lily, akan kah lily dapat beradaptasi dengan hidupnya yang baru, yang membuatnya melihat hal yang tidak bisa dilihat orang lain?" } },
  "Ilustrasi, Komik/Komik/Lineart Tiba-Tiba Indigo": { reader: true, readerTitle: "Lineart · Episode 18", gallery: pages("Ilustrasi Komik/Komik/Lineart Tiba-Tiba Indigo", 3), webtoon: {
    title: "Tiba-Tiba Indigo", creator: "FAN.NDIA_KOMIK", role: "Lineart", genres: ["Slice of life"], tone: "#8fdcff", ink: "#16324a",
    cover: "/images/webtoon-cover-indigo.webp", portrait: true, url: "https://www.webtoons.com/id/slice-of-life/tiba-tiba-indigo/list?title_no=9285", platform: "WEBTOON",
    synopsis: "Setelah terkena musibah yang membuat matanya buta, Aren beruntung mendapatkan seorang donor mata. Semua berlangsung lancar, namun ternyata... pengelihatan baru Aren membuatnya bisa melihat makhluk halus! Apakah ini berkah atau musibah? Bisakah Aren terbiasa dengan kemampuannya ini?" } },
  "Ilustrasi, Komik/Komik/Tetanggaku": { reader: true, gallery: pages("Ilustrasi Komik/Komik/Tetanggaku", 1) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Topi": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Topi", 5) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Terlambat": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Terlambat", 5) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Jurus melawan pocong": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Jurus melawan pocong", 5) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Kuliner": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Kuliner", 5) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Semak bergerak": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Semak bergerak", 5) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Skincare palsu": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Skincare palsu", 5) },
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Ayam warna warni": { ig: true, gallery: pages("Ilustrasi Komik/Mizan Publishing/komik strip KKPK/Ayam warna warni", 5) },
  // Komik cetak KKPK: tiap judul jadi buku (flipbook). Halaman 1 = sampul (Friendship tidak punya file sampul di Drive).
  "Ilustrasi, Komik/Mizan Publishing/komik cetak KKPK/Friendship": { book: { pages: pages("Ilustrasi Komik/Mizan Publishing/komik cetak KKPK/Friendship", 10), ratio: 567 / 813 } },
  "Ilustrasi, Komik/Mizan Publishing/komik cetak KKPK/Aku Bukan Anak Penakut": { book: { pages: pages("Ilustrasi Komik/Mizan Publishing/komik cetak KKPK/Aku Bukan Anak Penakut", 15), ratio: 567 / 813 } },
  "Ilustrasi, Komik/Mizan Publishing/komik cetak KKPK/Gara-gara Squishy": { book: { pages: pages("Ilustrasi Komik/Mizan Publishing/komik cetak KKPK/Gara-gara Squishy", 15), ratio: 567 / 813 } },
  "Ilustrasi, Komik/Mizan Publishing/komik cetak KKPK/Super Camp": { book: { pages: pages("Ilustrasi Komik/Mizan Publishing/komik cetak KKPK/Super Camp", 15), ratio: 567 / 813 } },
  "Ilustrasi, Komik/Mizan Publishing/Ilustrasi sampul buku": { gallery: pages("Ilustrasi Komik/Mizan Publishing/Ilustrasi", 3) },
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
  "Game/Game/Board Game Math Survival camp/board": D("1PXbDQkywuBJxIcxuqklSsP59_gz9isuy"),
  "Game/Game/Board Game Math Survival camp/Booklet": D("1FyHHoGXitGPW4_iA8H20QJ1_ofJUANB0"),
  "Game/Game/Board Game Math Survival camp/Rule Book": D("1EG8OsdboGv-8AtoamOVlDP4VfKNQi13k"),
  "Game/Game/expedition Quest": D("1_GjpJSPI8ofJhhGdfEaMQVScemCnZKjU"),
  "Game/Game/expedition Quest/Design Character": D("1_GjpJSPI8ofJhhGdfEaMQVScemCnZKjU"),
  "Ilustrasi, Komik/Buku cerita remaja": D("10FN3BO2ZEoUzp2Pwj3RQD4-rxpqklExI"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/komik strip KKPK": D("1rvM6V9ua7uu45ub33GTuJMITparC4OC8"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Topi": D("10fyoJNl-2U2iCeXI5k9WAeqi5NQ0jz5R"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Terlambat": D("10ZToHAiN-p8MGFUineNtrqI6HoT05wG7"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Jurus melawan pocong": D("10gTB4D02r4wo7Gx095eOkI-mmuRsiLIK"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Kuliner": D("10jtYS7ScSflH9sgbN0GkcwvUZpXzFxY0"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Semak bergerak": D("10nAPcLVl4bJKkZnBry4xLaPm9BeqnJ55"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Skincare palsu": D("10XNVJynfQung6hEaTfcUJ_gI19sbk060"),
  "Ilustrasi, Komik/Mizan Publishing/komik strip KKPK/Ayam warna warni": D("10MY0BwFjOr85mBGGVnFubglWVAl5gpVg"),
  "Ilustrasi, Komik/Mizan Publishing/komik cetak KKPK": D("10YtEbKa6RwyaBFTeNUGfNiCNA1sAWlEd"),
  "Ilustrasi, Komik/Mizan Publishing/Ilustrasi sampul buku": D("1AZT4qWEwxB3u2nOHGoAd9-Zat12fcjQa"),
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
