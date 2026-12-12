import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ROOT, find, isPass, deepPath } from "../folders.js";
import Flipbook from "../components/Flipbook.jsx";
import ScatterArchive from "../components/ScatterArchive.jsx";
import Lightbox from "../components/Lightbox.jsx";
import PixelFlower from "../components/PixelFlower.jsx";
import { useLang } from "../i18n.jsx";

// Penelusur folder: tampilannya hanya folder yang disusun di Drive; masuk ke folder untuk melihat isi/sub-folder.
export default function Projects() {
  const slugs = (useParams()["*"] || "").split("/").filter(Boolean);
  const { lang } = useLang();
  const en = lang === "en";
  const hit = slugs.length ? find(slugs) : { node: null, trail: [] };

  if (!hit) {
    return (
      <main className="project-page">
        <section className="project-hero">
          <h1>{en ? "Folder not found" : "Folder tidak ditemukan"}</h1>
          <Link to="/projects" className="back-link">{en ? "← Back to Projects" : "← Kembali ke Proyek"}</Link>
        </section>
      </main>
    );
  }
  if (!slugs.length) return <Navigate replace to={`/projects/${deepPath(ROOT[0]).join("/")}`} />;
  if (hit.node && isPass(hit.node)) return <Navigate replace to={`/projects/${[...slugs.slice(0, -1), ...deepPath(hit.node)].join("/")}`} />;
  return <Folder key={slugs.join("/")} node={hit.node} trail={hit.trail} en={en} />;
}

const clean = (s) => s.replace(/,/g, " &");

// folder berisi buku (GSM, Book, booklet) tampil sebagai buku, bukan sebagai pilihan tab
const bookOf = (k) => (k.content?.book && !k.kids.length ? { name: k.name, slug: k.slug, book: k.content.book }
  : !k.content && k.kids.length === 1 && k.kids[0].content?.book && !k.kids[0].kids.length
    ? { name: k.kids[0].name === "Book" ? k.name : k.kids[0].name, slug: k.slug, book: k.kids[0].content.book } : null);



function Folder({ node, trail, en }) {
  const [lb, setLb] = useState(null);
  const all = node ? node.kids : ROOT;
  // folder berisi buku (GSM, Book, booklet) langsung tampil sebagai buku di folder induknya, tanpa masuk lagi
  // folder pembungkus yang isinya hanya satu folder buku ikut dilebur: yang muncul langsung bukunya
  const bookKids = all.map(bookOf).filter(Boolean);
  const kids = all.filter((k) => !bookOf(k));
  const c = node?.content;
  const title = node ? clean(node.name) : en ? "Works." : "Karya.";
  const urlOf = (slugsArr) => `/projects/${slugsArr.join("/")}`;
  const here = trail.map((t) => t.slug);
  const lbImages = (c?.gallery ?? []).map((src) => ({ src }));
  const up = trail.slice(0, -1).map((t, i) => [t, i]).filter(([t]) => !isPass(t)).pop();
  const backTo = up ? urlOf(here.slice(0, up[1] + 1)) : "/projects";
  const empty = node && !kids.length && !c && !bookKids.length;

  // Pilihan folder = baris tab di atas (satu baris per tingkat), jadi pindah folder cukup klik tanpa menutup/kembali.
  const rows = [];
  trail.forEach((t, i) => {
    if (isPass(t) || !i) return; // folder induk sudah ada di tag beranda, jadi nggak dibikin pill
    const parent = i ? trail[i - 1] : null;
    const sibs = (parent ? parent.kids : ROOT).filter((k) => !bookOf(k));
    const items = sibs.map((k) => ({ key: k.slug, label: clean(k.name), active: k === t, to: urlOf([...here.slice(0, i), ...deepPath(k)]) }));
    if (parent && (parent.content || parent.kids.some((k) => bookOf(k)))) items.unshift({ key: "_ov" + parent.slug, label: en ? "Overview" : "Ringkasan", active: false, to: urlOf(here.slice(0, i)) });
    if (items.length > 1) rows.push(items);
  });
  if (node && kids.length) rows.push(kids.map((k) => ({ key: k.slug, label: clean(k.name), active: false, to: urlOf([...here, ...deepPath(k)]) })));
  if (node && !c && !bookKids.length && kids.length) return <Navigate replace to={rows[rows.length - 1][0].to} />;

  return (
    <main className="project-page">
      <PixelFlower />
      <section className="project-hero folder-hero">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <p className="eyebrow">{en ? "MY CREATIVE ARCHIVE" : "ARSIP KREATIF SAYA"} / 2020 — 2026</p>
          <nav className="crumbs" aria-label="breadcrumb">
            <Link to="/projects">{en ? "Projects" : "Proyek"}</Link>
            {trail.map((t, i) => (isPass(t) ? null : (
              <span key={t.slug}>
                <i>/</i>
                {i === trail.length - 1 ? <b>{clean(t.name)}</b> : <Link to={urlOf(here.slice(0, i + 1))}>{clean(t.name)}</Link>}
              </span>
            )))}
          </nav>
          <h1>{node ? title : <>{en ? "Selected" : "Karya"}<br /><span>{en ? "Works." : "Pilihan."}</span></>}</h1>
          {!node && <p>{en ? "Pick a folder to explore." : "Pilih folder untuk menjelajah."}</p>}
          {node && (
            <Link to={backTo} className="back-link">
              {en ? "← Back" : "← Kembali"}
            </Link>
          )}
        </motion.div>
      </section>

      {rows.length > 0 && (
        <nav className="folder-tabs" aria-label="folder">
          {rows.map((row, ri) => (
            <div className="folder-tabrow" key={ri}>
              {row.map((it) => (
                <Link key={it.key} to={it.to} replace className={`folder-pill${it.active ? " on" : ""}`} aria-current={it.active ? "page" : undefined}>{it.label}</Link>
              ))}
            </div>
          ))}
        </nav>
      )}

      <section className="project-gallery folder-body">
        {bookKids.map((k) => (
          <div className="folder-block" key={k.slug}>
            <Flipbook pages={k.book.pages} title={clean(k.name)} ratio={k.book.ratio} />
          </div>
        ))}

        {c?.book && (
          <div className="folder-block">
            <Flipbook pages={c.book.pages} title={clean(node.name)} ratio={c.book.ratio} />
          </div>
        )}

        {c?.video && (
          <div className="folder-block">
            <h2>{en ? "GAMEPLAY VIDEO" : "VIDEO GAMEPLAY"}</h2>
            <div className="detail-video-container"><video src={c.video} controls playsInline preload="metadata" /></div>
          </div>
        )}

        {c?.scatter && (
          <div className="folder-block">
            <ScatterArchive images={c.gallery} title={clean(node.name) + " Archives"} />
          </div>
        )}

        {c?.gallery && !c.scatter && (
          <div className="folder-block">
            <h2>{en ? "FILES" : "ISI FOLDER"}</h2>
            <div className="detail-gallery">
              {c.gallery.map((src, i) => (
                <div key={src} className="detail-image" onClick={() => setLb(i)}>
                  <img src={src} alt={`${clean(node.name)} ${i + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
            <Lightbox images={lbImages} index={lb} setIndex={setLb} title={clean(node.name)} />
          </div>
        )}

        {node?.drive && (
          <p className="folder-note">
            <a className="drive-link" href={node.drive} target="_blank" rel="noopener noreferrer">
              {en ? "View original full-quality files on Google Drive ↗" : "Lihat file asli kualitas penuh di Google Drive ↗"}
            </a>
          </p>
        )}

        {node && node.files > 0 && !node.drive && !c && !bookKids.length && (
          <p className="folder-note">{node.files} {en ? "files in this folder will be added soon." : "file di folder ini segera ditambahkan."}</p>
        )}
        {empty && node.files === 0 && <p className="folder-note">{en ? "This folder is empty for now." : "Folder ini masih kosong."}</p>}
      </section>
    </main>
  );
}
