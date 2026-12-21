import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ROOT, find, isPass, deepPath } from "../folders.js";
import Flipbook from "../components/Flipbook.jsx";
import ScatterArchive from "../components/ScatterArchive.jsx";
import IGPost from "../components/IGPost";
import Lightbox from "../components/Lightbox.jsx";
import DuckBuilder from "../components/DuckBuilder.jsx";
import Model3D from "../components/Model3D.jsx";
import RuleBook3D from "../components/RuleBook3D.jsx";
import CardViewer from "../components/CardViewer.jsx";
import CardStack from "../components/CardStack.jsx";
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
  if (hit.node && isPass(hit.node)) return <Navigate replace to={`/projects/${[...slugs.slice(0, -1), ...deepPath(hit.node)].join("/")}`} />;
  return <Folder node={hit.node} trail={hit.trail} en={en} />;
}

const clean = (s) => s.replace(/,/g, " &");

// folder berisi buku (GSM, Book, booklet) tampil sebagai buku, bukan sebagai pilihan tab
const bookOf = (k) => (k.content?.book && !k.kids.length ? { name: k.name, slug: k.slug, book: k.content.book } : null);

function Folder({ node, trail, en }) {
  const [lb, setLb] = useState(null);
  const all = node ? node.kids : ROOT;
  // folder berisi buku (GSM, Book, booklet) langsung tampil sebagai buku di folder induknya, tanpa masuk lagi
  // folder pembungkus (mis. Revisual Reventive, Fonto font) tetap jadi pilihan pill; di dalamnya baru muncul bukunya
  const bookKids = all.map(bookOf).filter(Boolean).map((b) => (b.name === "Book" && node ? { ...b, name: node.name } : b));
  const kids = all.filter((k) => !bookOf(k));
  const c = node?.content;
  const title = node ? clean(node.name) : en ? "Works." : "Karya.";
  const urlOf = (slugsArr) => `/projects/${slugsArr.join("/")}`;
  const here = trail.map((t) => t.slug);
  const lbImages = (c?.gallery ?? []).map((src) => ({ src }));
  const empty = node && !kids.length && !c && !bookKids.length;

  // Pilihan folder = baris tab di atas (satu baris per tingkat), jadi pindah folder cukup klik tanpa menutup/kembali.
  const rows = [];
  trail.forEach((t, i) => {
    if (!i) return; // folder induk sudah ada di tag beranda, jadi nggak dibikin pill
    const parent = i ? trail[i - 1] : null;
    const sibs = (parent ? parent.kids : ROOT).filter((k) => !bookOf(k));
    const items = sibs.map((k) => ({ key: k.slug, label: clean(k.name), active: k === t, to: urlOf([...here.slice(0, i), ...deepPath(k)]) }));
    if (parent && (parent.content || parent.kids.some((k) => bookOf(k)))) items.unshift({ key: "_ov" + parent.slug, label: en ? "Overview" : "Ringkasan", active: false, to: urlOf(here.slice(0, i)) });
    if (items.length > 1) rows.push({ label: (en ? "In " : "Di dalam ") + clean(parent.name), items });
  });
  if (node && kids.length) rows.push({ label: (en ? "Inside " : "Isi ") + clean(node.name), items: kids.map((k) => ({ key: k.slug, label: clean(k.name), active: false, to: urlOf([...here, ...deepPath(k)]) })) });
  if (node && !c && !bookKids.length && kids.length) return <Navigate replace to={rows[rows.length - 1].items[0].to} />;

  return (
    <main className="project-page">
      <section className="project-hero folder-hero">
        <DuckBuilder />
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                    <nav className="crumbs" aria-label="breadcrumb">
            <Link to="/#archive">{en ? "Visual Archive" : "Arsip Visual"}</Link>
            {trail.map((t, i) => (isPass(t) ? null : (
              <span key={t.slug}>
                <i>/</i>
                {i === trail.length - 1 ? <b>{clean(t.name)}</b> : <Link to={urlOf(here.slice(0, i + 1))}>{clean(t.name)}</Link>}
              </span>
            )))}
          </nav>
          <h1>{node ? title : <>{en ? "Selected" : "Karya"}<br /><span>{en ? "Works." : "Pilihan."}</span></>}</h1>
          {!node && <p>{en ? "Pick a folder to explore." : "Pilih folder untuk menjelajah."}</p>}
        </motion.div>
      </section>

      {rows.length > 0 && (
        <nav className="folder-tabs" aria-label="folder">
          {rows.map((row, ri) => (
            <div className="folder-tabgroup" key={ri}>
              <p className="folder-tablabel">{row.label}</p>
              <div className="folder-tabrow">
              {row.items.map((it) => (
                <Link key={it.key} to={it.to} replace className={`folder-pill${it.active ? " on" : ""}`} aria-current={it.active ? "page" : undefined}>{it.label}</Link>
              ))}
              </div>
            </div>
          ))}
        </nav>
      )}

      <section className="project-gallery folder-body" key={here.join("/")}>
        {!node && (
          <div className="root-folders">
            {ROOT.map((f, i) => (
              <Link key={f.slug} to={urlOf(deepPath(f))} className="root-folder">
                <span className="root-no">0{i + 1}</span>
                <h3>{clean(f.name)}</h3>
                <ul>{f.kids.map((k) => <li key={k.slug}>{clean(k.name)}</li>)}</ul>
                <span className="root-go">{en ? "Open folder" : "Buka folder"} ↗</span>
              </Link>
            ))}
          </div>
        )}
        {bookKids.map((k) => (
          <div className="folder-block" key={k.slug}>
            <Flipbook pages={k.book.pages} title={clean(k.name)} ratio={k.book.ratio} />
          </div>
        ))}

        {c?.webtoon && (() => {
          const w = c.webtoon;
          return (
            <div className="folder-block">
              <article className="wt-card" style={{ "--wt": w.tone, "--wt-ink": w.ink }}>
                <div className="wt-head">
                  <img className={"wt-cover" + (w.round ? " round" : "") + (w.portrait ? " portrait" : "")} src={w.cover} alt={w.title} />
                  <div className="wt-meta">
                    <p className="wt-genres">{w.genres.map((g) => <span key={g}>{g}</span>)}</p>
                    <h2>{w.title}</h2>
                    <p className="wt-by">{w.creator}{w.verified && <i className="wt-ok" title="Verified" />}</p>
                    {w.role && <p className="wt-role">{en ? "My part" : "Peran gue"}: {w.role}</p>}
                  </div>
                </div>
                <div className="wt-body">
                  <p className="wt-syn">{w.synopsis}</p>
                  <a className="wt-btn" href={w.url} target="_blank" rel="noopener noreferrer">{en ? "Read on" : "Baca di"} {w.platform} ↗</a>
                </div>
              </article>
            </div>
          );
        })()}

        {c?.ig && c.gallery && (
          <div className="folder-block">
            <IGPost images={c.gallery} title={clean(node.name)} sub={clean(trail[trail.length - 2]?.name ?? "")} />
          </div>
        )}

        {c?.reader && c.gallery && (
          <div className="folder-block">
            {c.readerTitle && <h2>{c.readerTitle}</h2>}
            <div className="wt-reader">
              {c.gallery.map((src, i) => (
                <img key={src} src={src} alt={`${clean(node.name)} ${i + 1}`} loading="lazy" onClick={() => setLb(i)} />
              ))}
            </div>
            <Lightbox images={lbImages} index={lb} setIndex={setLb} title={clean(node.name)} />
          </div>
        )}

        {c?.book && (
          <div className="folder-block">
            <Flipbook pages={c.book.pages} title={c.bookTitle || clean(node.name)} ratio={c.book.ratio} />
          </div>
        )}

        {c?.duo && (
          <div className="folder-block duo">
            {c.duo.map((d) => (
              <div className="duo-col" key={d.title}>
                <h2>{d.title} · {d.images.length}</h2>
                <CardStack images={d.images} title={d.title} en={en} ratio={d.ratio} />
              </div>
            ))}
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
            <ScatterArchive images={c.gallery} title={clean(node.name) + " Archives"} auto={clean(node.name) !== "Ilustrasi"} bgWords={clean(node.name) === "Ilustrasi" ? undefined : [clean(node.name), "Gallery"]} />
          </div>
        )}

        {c?.model && (
          <div className="folder-block">
            <Model3D {...c.model} title={clean(node.name)} en={en} />
          </div>
        )}

        {c?.rulebook && (
          <div className="folder-block">
            <RuleBook3D {...c.rulebook} title={clean(node.name)} en={en} />
          </div>
        )}

        {c?.cards3d && (
          <div className="folder-block">
            <CardViewer images={c.gallery} title={clean(node.name)} en={en} />
          </div>
        )}

        {c?.stack && (
          <div className="folder-block">
            <CardStack images={c.gallery} title={clean(node.name)} en={en} ratio={c.ratio} />
          </div>
        )}

        {c?.gallery && !c.scatter && !c.stack && !c.reader && !c.ig && (
          <div className="folder-block">
            <h2>{en ? "FILES" : "ISI FOLDER"} · {c.gallery.length}</h2>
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
