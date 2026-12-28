"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { keahlian, langkah, lembar, perjalanan, profil, proyek } from "@/data/isi";
import { teknologi } from "@/lib/teknologi";
import { babak, gayaBabak } from "@/lib/babak";
import { garisPerjalanan, LEBAR_JALUR, TINGGI_JALUR } from "@/lib/garis";
import { jalankan } from "@/lib/jalankan";
import Potret from "./Potret";
import Setip from "./Setip";

const bagian = babak.map((b) => [b.id, b.nama] as const);
const kontak = [
  { label: "LinkedIn", url: profil.linkedin },
  profil.github && { label: "GitHub", url: profil.github },
  profil.cv && { label: "Unduh CV", url: profil.cv },
].filter(Boolean) as { label: string; url: string }[];

const Spiral = () => <div className="spiral" aria-hidden="true" />;
const NamaBesar = () => (
  <svg className="nama-besar" viewBox="0 0 900 330" aria-hidden="true">
    <defs>
      <pattern id="arsir-nama" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <rect width="13" height="13" fill="#fff" /><path d="M3 -1Q5 6 3 14M9.500 -1Q8 6 10 14" stroke="#2f55c8" strokeWidth="4.200" fill="none" />
      </pattern>
    </defs>
    {[...profil.panggilan].map((h, i) => {
      const x = [16, 170, 400, 600][i] ?? 16 + i * 190;
      return <text key={i} x={x} y={i === 2 ? 232 : 246} fontSize="290" fontWeight="800" fill="url(#arsir-nama)" stroke="#23294a" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke" transform={`rotate(${[-3, 2, -2, 3][i % 4]} ${x + 80} 180)`}>{h}</text>;
    })}
  </svg>
);
const polos = (s: string) => s.replace(/~~.+?~~ ?/g, "").replaceAll("==", "");

export default function Halaman() {
  const akar = useRef<HTMLDivElement>(null);
  useGSAP(() => jalankan(akar.current!), { scope: akar });

  return (
    <div ref={akar} className="buku">
      <div className="layar-awal" aria-hidden="true"><canvas className="coretan" /><canvas className="serbuk" /></div>
      <nav className="penggaris" aria-label="Bagian halaman">
        <ol>{bagian.map(([id, n]) => <li key={id}><a href={`#${id}`} data-lompat><span>{n}</span></a></li>)}</ol>
        <div className="jarum" aria-hidden="true"><i /><span className="catatan" /></div>
      </nav>

      <main>
        <section className="babak sampul" id="sampul" style={gayaBabak("sampul")}>
          <div className="lekat">
            <div className="halaman-sampul">
              <div className="sampul-isi">
                <h1><span className="sr">{profil.nama}</span><NamaBesar /></h1>
                <p className="nama-lengkap" aria-hidden="true">{profil.nama}</p>
                <p className="peran">{profil.peran}</p>
                <p className="kalimat">{profil.kalimat}</p>
              </div>
              <i className="lipatan" aria-hidden="true" />
              <div className="setip-besar"><p className="balon" /><Setip /></div>
            </div>
          </div>
        </section>

        <section className="babak tentang" id="tentang" style={gayaBabak("tentang")}>
          <div className="lekat">
            <Spiral />
            <canvas className="tiga" data-adegan="pesawat" aria-hidden="true" />
            <div className="tentang-judul"><h2>Tentang saya</h2><div className="bingkai"><Potret /></div></div>
            <div className="alt"><h3>{lembar.judul}</h3><p>{polos(lembar.baris.join(" "))}</p></div>
          </div>
        </section>

        <section className="babak proses" id="proses" style={gayaBabak("proses")}>
          <div className="lekat">
            <canvas className="tiga" data-adegan="warung" aria-hidden="true" />
            <div className="langkah">{langkah.map((l) => <div key={l.judul}><h2>{l.judul}</h2><p>{l.isi}</p></div>)}</div>
          </div>
        </section>

        <section className="babak perjalanan" id="perjalanan" style={gayaBabak("perjalanan")}>
          <div className="lekat">
            <Spiral />
            <h2>Satu garis, belum putus</h2>
            <div className="jalur" style={{ width: LEBAR_JALUR, height: TINGGI_JALUR }}>
              <svg viewBox={`0 0 ${LEBAR_JALUR} ${TINGGI_JALUR}`} aria-hidden="true">
                <path className="goresan" d={garisPerjalanan} /><path className="goresan tipis" d={garisPerjalanan} transform="translate(2.500 -2)" />
                <g className="pulpen">
                  <g transform="rotate(34)" stroke="#23294a" strokeWidth="4" strokeLinejoin="round">
                    <path d="M0 0L-7 -22H7z" fill="#e8e3d2" /><path d="M-12 -22H12V-150H-12z" fill="#fff" /><path d="M-12 -92H12V-168Q0 -178 -12 -168z" fill="#2f55c8" /><path d="M12 -160H22V-104" fill="none" />
                    <g transform="translate(0 -62)"><ellipse cx="-4" cy="-4" rx="4" ry="6" fill="#23294a" stroke="none" /><ellipse cx="6" cy="-4" rx="4" ry="6" fill="#23294a" stroke="none" /><path d="M-4 8q5 4 10 0" fill="none" strokeWidth="3" /></g>
                  </g>
                </g>
              </svg>
              <ol>{perjalanan.map((p, i) => <li key={p.judul} style={{ left: 120 + i * 560 }}><h3>{p.judul}</h3><p>{p.isi}</p></li>)}</ol>
            </div>
          </div>
        </section>

        <section className="babak keahlian" id="keahlian" style={gayaBabak("keahlian")}>
          <div className="lekat">
            <Spiral />
            <canvas className="tiga bisa-tarik" data-adegan="remah" aria-hidden="true" />
            <h2>Yang tersisa dari banyak menghapus</h2>
            <div className="kelompok">{keahlian.map((k, i) => <div key={k.judul}><p className="hitungan">{i + 1} dari {keahlian.length}</p><h3>{k.judul}</h3><p>{k.isi}</p><p className="alt">{k.kata.join(", ")}</p></div>)}</div>
            <p className="petunjuk">Tarik remahnya untuk memutar</p>
          </div>
        </section>

        <section className="babak proyek" id="proyek" style={gayaBabak("proyek")}>
          <div className="lekat">
            <Spiral />
            <canvas className="tiga" data-adegan="proyek" aria-hidden="true" />
            <div className="kartu-kartu">
              <article className="kartu di-kanan"><h2>Proyek</h2><p>Ikuti Setip. Jalan yang ia lewati jadi berwarna, dan di tiap perhentian ada yang ia bangun.</p></article>
              {proyek.map((p, i) => (
                <article className={`kartu ${i % 2 ? "di-kanan" : "di-kiri"}`} key={p.nama}>
                  <p className={p.contoh ? "keterangan contoh" : "keterangan"}>{p.keterangan}</p>
                  <h3>{p.nama}</h3>
                  <p>{p.cerita}</p>
                  {p.peran && <p className="peran-saya">Peran saya: {p.peran}</p>}
                  {p.teknologi.length > 0 && <p className="tek">{p.teknologi.map((t) => teknologi[t].nama).join(", ")}</p>}
                  {p.tautan && <p className="tautan">{p.tautan.map((t) => <a key={t.url} href={t.url} target="_blank" rel="noopener noreferrer">{t.label}<span className="sr"> {p.nama}, tab baru</span></a>)}</p>}
                </article>
              ))}
            </div>
            <p className="balon balon-3d" aria-hidden="true" />
            <div className="tombol"><button type="button" data-geser="-1">Sebelumnya</button><button type="button" data-geser="1">Berikutnya</button></div>
          </div>
        </section>

        <section className="babak kontak" id="kontak" style={gayaBabak("kontak")}>
          <div className="lekat">
            <Spiral />
            <div className="sapa">
              <h2>Punya coretan yang mau dijadikan sesuatu?</h2>
              {profil.email && <p className="surel"><a href={`mailto:${profil.email}`}>{profil.email}</a><button type="button" className="teks" data-salin={profil.email}>salin</button></p>}
            </div>
            <div className="nama-cat">
              <canvas role="img" aria-label={`Tulisan ${profil.panggilan} yang bisa diwarnai dengan kursor`} />
              <button type="button" className="teks" data-hapus-warna>Hapus warnanya</button>
            </div>
            <footer className="kaki">
              <nav aria-label="Tautan dan pintasan">
                <ul>
                  {kontak.map((k) => <li key={k.url}><a href={k.url} target="_blank" rel="noopener noreferrer">{k.label}</a></li>)}
                  {bagian.slice(0, -1).map(([id, n]) => <li key={id}><a href={`#${id}`} data-lompat>{n.replace(" saya", "")}</a></li>)}
                  <li><a href="/bermain.html">Main sama Setip</a></li>
                </ul>
              </nav>
              <p>{profil.nama}, {profil.kota}</p>
            </footer>
          </div>
        </section>
      </main>

      <div className="sapuan" aria-hidden="true"><Setip /></div>
      <p className="kabar" role="status" hidden>Internetmu terputus. <a href="/bermain.html">Main dulu sama Setip</a></p>
      <div className="teman" aria-hidden="true"><p className="balon" /><Setip /></div>
    </div>
  );
}
