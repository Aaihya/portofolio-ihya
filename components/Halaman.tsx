"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { arahan, keahlian, langkah, lembar, perjalanan, profil, proyek } from "@/data/isi";
import { teknologi } from "@/lib/teknologi";
import { garisPerjalanan, LEBAR_JALUR, TINGGI_JALUR } from "@/lib/garis";
import { jalankan } from "@/lib/jalankan";
import Potret from "./Potret";
import Setip from "./Setip";

const bagian = [
  ["sampul", "Halaman depan"], ["tentang", "Tentang saya"], ["proses", "Cara kerja saya"], ["perjalanan", "Perjalanan saya"],
  ["keahlian", "Keahlian saya"], ["proyek", "Proyek saya"], ["kontak", "Kontak saya"],
];
const kontak = [
  { label: "LinkedIn", url: profil.linkedin },
  profil.github && { label: "GitHub", url: profil.github },
].filter(Boolean) as { label: string; url: string }[];

const SetipTombol = () => <button type="button" className="sentuh" data-setip aria-label="Sapa Setip"><Setip /></button>;
/* Garis tepi kartu yang digambar si Pulpen. Bentuk garisnya diisi lib/jalankan.ts, mengikuti ukuran kartu. */
const TepiKartu = () => (
  <>
    <svg className="tepi-kartu" aria-hidden="true"><path pathLength="1" /></svg>
    <svg className="pena-kartu" viewBox="0 0 60 60" aria-hidden="true"><g stroke="#23294a" strokeWidth="3" strokeLinejoin="round"><path d="M1 59L6 44l9 9z" fill="#e8e3d2" /><path d="M6 44L38 12l9 9-32 32z" fill="#fff" /><path d="M25 25L43 7q7-3 10 0t0 10L34 34z" fill="#2f55c8" /><path d="M19 36v.500M26 41v.500" strokeWidth="4" strokeLinecap="round" /></g></svg>
  </>
);
const PanahBawah = () => <svg viewBox="0 0 30 34" aria-hidden="true"><path d="M15 3q-1.500 12 0 26M5 19q6 4 10 11 4-7 10-11" fill="none" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const PanahSamping = ({ balik = false }) => <svg viewBox="0 0 34 30" aria-hidden="true"><path d="M4 15q13 -1.500 26 0M20 5q4 6 11 10-7 4-11 10" fill="none" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" strokeLinejoin="round" transform={balik ? "rotate(180 17 15)" : undefined} /></svg>;
/* Petunjuk scroll di layar sentuh. Menyingkir sendiri menjelang akhir bagian. */
const Arahan = ({ children, lanjut }: { children: string; lanjut?: string }) => <p className="arahan" data-lanjut={lanjut}><PanahBawah /><span>{children}</span></p>;
const tinggi = (n: number) => ({ "--t": n }) as React.CSSProperties; // panjang bagian, dalam persen tinggi layar. Di HP dipendekkan lewat CSS.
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
      <button type="button" className="tab-isi" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7q8-1.500 16 0M4 12.500q8-1.500 16 0M4 18q6-1.500 11 0" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" /></svg><span className="tab-nama">Halaman depan</span><b className="tab-ke">1/{bagian.length}</b></button>

      <main>
        <section className="sampul" id="sampul">
          <div className="sampul-isi">
            <h1><span className="sr">{profil.nama}</span><NamaBesar /></h1>
            <p className="nama-lengkap" aria-hidden="true">{profil.nama}</p>
            <p className="peran">{profil.peran}</p>
            <p className="kalimat">{profil.kalimat}</p>
          </div>
          <a className="mulai-sini" href="#tentang" data-lompat>
            <PanahBawah />
            <span>Scroll ke bawah buat mulai</span>
          </a>
          <div className="setip-besar"><p className="balon" /><SetipTombol /></div>
        </section>

        <section className="tentang" id="tentang" style={tinggi(560)}>
          <div className="lekat">
            <Spiral />
            <canvas className="tiga" data-adegan="pesawat" aria-hidden="true" />
            <div className="tentang-judul"><h2>Tentang saya</h2><div className="bingkai"><Potret /></div></div>
            {profil.cv && <button type="button" className="tombol-cv" data-buka-cv><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M6.500 10.500L12 15.500l5.500-5M4 20.500h16" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" /></svg>Unduh CV</button>}
            <Arahan lanjut={arahan.tentangLanjut}>{arahan.tentang}</Arahan>
            <div className="alt"><h3>{lembar.judul}</h3><p>{polos(lembar.baris.join(" "))}</p></div>
          </div>
        </section>

        <section className="proses" id="proses" style={tinggi(540)}>
          <div className="lekat">
            <canvas className="tiga" data-adegan="warung" aria-hidden="true" />
            <div className="langkah">{langkah.map((l) => <div key={l.judul}><h2>{l.judul}</h2><p>{l.isi}</p></div>)}</div>
            <Arahan>{arahan.proses}</Arahan>
          </div>
        </section>

        <section className="perjalanan" id="perjalanan" style={tinggi(560)}>
          <div className="lekat">
            <Spiral />
            <h2>Satu garis, belum putus</h2>
            <div className="jalur" style={{ width: LEBAR_JALUR, height: TINGGI_JALUR }}>
              <svg viewBox={`0 0 ${LEBAR_JALUR} ${TINGGI_JALUR}`} aria-hidden="true">
                <path className="goresan" pathLength="1000" d={garisPerjalanan} /><path className="goresan tipis" pathLength="1000" d={garisPerjalanan} transform="translate(2.500 -2)" />
                <g className="pulpen">
                  <g transform="rotate(34)" stroke="#23294a" strokeWidth="4" strokeLinejoin="round">
                    <path d="M0 0L-7 -22H7z" fill="#e8e3d2" /><path d="M-12 -22H12V-150H-12z" fill="#fff" /><path d="M-12 -92H12V-168Q0 -178 -12 -168z" fill="#2f55c8" /><path d="M12 -160H22V-104" fill="none" />
                    <g transform="translate(0 -62)"><ellipse cx="-4" cy="-4" rx="4" ry="6" fill="#23294a" stroke="none" /><ellipse cx="6" cy="-4" rx="4" ry="6" fill="#23294a" stroke="none" /><path d="M-4 8q5 4 10 0" fill="none" strokeWidth="3" /></g>
                  </g>
                </g>
              </svg>
              <ol>{perjalanan.map((p, i) => <li key={p.judul} style={{ left: 120 + i * 560 }}><h3>{p.judul}</h3><p>{p.isi}</p></li>)}</ol>
            </div>
            <Arahan>{arahan.perjalanan}</Arahan>
          </div>
        </section>

        <section className="keahlian" id="keahlian" style={{ ...tinggi(keahlian.length * 125), "--n": keahlian.length } as React.CSSProperties}>
          <div className="lekat">
            <Spiral />
            <canvas className="tiga bisa-tarik" data-adegan="remah" aria-hidden="true" />
            <h2>Yang tersisa dari banyak menghapus</h2>
            <div className="kelompok">{keahlian.map((k, i) => <div key={k.judul}><p className="hitungan">{i + 1} dari {keahlian.length}</p><h3>{k.judul}</h3><p>{k.isi}</p><p className="alt">{k.kata.join(", ")}</p></div>)}</div>
            <p className="petunjuk">Tarik remahnya untuk memutar</p>
            <div className="panah-keahlian">
              <button type="button" data-putar="-1" aria-label="Keahlian sebelumnya"><PanahSamping balik /></button>
              <button type="button" data-putar="1" aria-label="Keahlian berikutnya"><PanahSamping /></button>
              <span aria-hidden="true" data-akhir={arahan.keahlianAkhir}>{arahan.keahlian}</span>
            </div>
          </div>
          {keahlian.map((k, i) => <i className="henti" key={k.judul} style={{ "--i": i } as React.CSSProperties} aria-hidden="true" />)}
        </section>

        <section className="proyek" id="proyek" style={tinggi((proyek.length + 1) * 115)}>
          <div className="lekat">
            <Spiral />
            <canvas className="tiga" data-adegan="proyek" aria-hidden="true" />
            <button type="button" className="setip-3d" data-setip aria-label="Sapa Setip" />
            <div className="kartu-kartu">
              <article className="kartu di-kanan"><TepiKartu /><h2>Proyek</h2><p>Ikuti Setip. Di tiap perhentian ada yang ia bangun. Pencet Berikutnya, nanti dia lari duluan.</p></article>
              {proyek.map((p, i) => (
                <article className={`kartu ${i % 2 ? "di-kanan" : "di-kiri"}`} key={p.nama}>
                  <TepiKartu />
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
            <div className="tombol"><button type="button" data-geser="-1">Sebelumnya</button><span className="nomor" /><button type="button" data-geser="1">Berikutnya</button></div>
          </div>
        </section>

        <section className="kontak" id="kontak">
          <div className="lekat">
            <Spiral />
            <div className="sapa">
              <h2>Punya coretan yang mau dijadikan sesuatu?</h2>
              {profil.email && <p className="surel"><a href={`mailto:${profil.email}`}>{profil.email}</a><button type="button" className="teks" data-salin={profil.email}>salin</button></p>}
            </div>
            <canvas className="remah-cat" aria-hidden="true" />
            <div className="nama-cat">
              <canvas role="img" aria-label={`Tulisan ${profil.panggilan} yang bisa diwarnai dengan kursor`} />
              <p className="ajakan-warna">Usap hurufnya biar berwarna.</p>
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
      <div className="teman"><p className="balon" aria-hidden="true" /><SetipTombol /></div>
      <p className="sr" role="status" data-suara />

      <dialog className="lembar-dialog daftar" aria-label="Daftar isi">
        <p className="judul-dialog">Daftar isi</p>
        <ol>{bagian.map(([id, n]) => <li key={id}><a href={`#${id}`} data-lompat>{n}</a></li>)}</ol>
        <button type="button" className="tombol-dialog" data-tutup>Tutup</button>
      </dialog>
      {profil.cv && (
        <dialog className="lembar-dialog dialog-cv" aria-labelledby="judul-cv">
          <div className="pembawa" aria-hidden="true"><Setip /></div>
          <h2 id="judul-cv">Mau unduh CV saya?</h2>
          <p>PDF satu halaman. Isinya pendidikan, pengalaman, proyek, dan keahlian saya.</p>
          <div className="pilihan">
            <a className="tombol-dialog utama" href={profil.cv} download data-unduh>Unduh CV</a>
            <a className="tombol-dialog" href={profil.cv} target="_blank" rel="noopener">Lihat dulu</a>
            <button type="button" className="teks" data-tutup>Nanti saja</button>
          </div>
        </dialog>
      )}
    </div>
  );
}
