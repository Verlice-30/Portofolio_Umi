import { useState } from "react";
import Model3D from "./Model3D.jsx";

// Kartu 3D: pilih satu kartu, putar / balik untuk lihat belakangnya. images[0] = sisi belakang kartu.
export default function CardViewer({ images, title, en = true }) {
  const back = images[0];
  const fronts = images.slice(1);
  const [i, setI] = useState(0);
  return (
    <div className="cv">
      <Model3D w={2 / 3} h={1} d={0.006} round={0.05} edge="#efe3c0" start={{ rx: 6, ry: -18 }} fit={1.1} en={en}
        faces={{ front: fronts[i], back }} title={`${title} · ${i + 1}/${fronts.length}`} />
      <div className="cv-grid" role="listbox" aria-label={title}>
        {fronts.map((src, k) => (
          <button type="button" key={src} className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`${title} ${k + 1}`}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
