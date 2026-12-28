import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { arahan, celetuk, perjalanan, petunjukSetip, proyek, reaksi } from "@/data/isi";
import { buatCat, LEBAR_NAMA, TINGGI_NAMA, WARNA } from "./cat";
import { gaya, LAMA_EMOSI, type Reaksi } from "./emosi";
import { garisPerjalanan, titikSepanjang } from "./garis";
import { buatHapusan } from "./hapus";
import { henti, scrollUntuk } from "./henti";
import { pasangWajah, rangka } from "./setip";
import type { Adegan } from "./tiga/panggung";

gsap.registerPlugin(ScrollTrigger);

const FONT = '"Shantell Sans Variable"';
const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Menghidupkan seluruh halaman. Mengembalikan fungsi untuk membersihkannya. */
export function jalankan(akar: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => akar.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...akar.querySelectorAll<T>(s)];
  const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const batal = new AbortController();
  const dengar = { signal: batal.signal, passive: true } as const;
  let mati = false;
  const tanpa3d = () => akar.classList.contains("tanpa-3d");
  const media = window.matchMedia("(max-aspect-ratio: 1/1)"); // sama dengan yang di globals.css

  const sentuhan = window.matchMedia("(hover: none) and (pointer: coarse)").matches; // sama dengan yang di globals.css

  /* Ukuran halaman disimpan di sini, jadi browser tidak perlu menghitung tata letak di tiap frame. */
  const seksi = $$("main > section"), teman = $(".teman"), besar = $(".setip-besar");
  const tata = { atas: [] as number[], tinggi: [] as number[], total: 1, kaki: 0, hapus: 0, teman: { kiri: 0, atas: 0, lebar: 1, tinggi: 1 }, besar: { kiri: 0, atas: 0, lebar: 1, tinggi: 1, min: 0, maks: 0 } };
  const ukurTata = () => {
    akar.classList.toggle("pendek", $(".perjalanan .lekat").clientHeight < 760);
    tata.atas = seksi.map((s) => s.offsetTop); tata.tinggi = seksi.map((s) => s.offsetHeight);
    tata.total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    tata.kaki = $("#kontak").offsetTop + $(".kaki").offsetTop;
    const th = $("[data-hapus-warna]"); tata.hapus = th.offsetLeft + th.offsetWidth + 10;
    tata.teman = { kiri: teman.offsetLeft, atas: teman.offsetTop, lebar: teman.offsetWidth, tinggi: teman.offsetHeight };
    const isi = $(".sampul-isi"), b = { kiri: besar.offsetLeft, atas: besar.offsetTop, lebar: besar.offsetWidth, tinggi: besar.offsetHeight };
    // Di laptop Setip berkeliling di kanan tulisan, di HP selebar layar.
    tata.besar = { ...b, min: media.matches ? 14 - b.kiri : Math.min(0, isi.offsetLeft + isi.offsetWidth + 24 - b.kiri), maks: innerWidth - b.kiri - b.lebar - (media.matches ? 14 : 34) };
  };

  /* Posisi scroll tiap bagian, 0 sampai 1. */
  const p: Record<string, number> = { tentang: 0, proses: 0, perjalanan: 0, keahlian: 0, proyek: 0 };
  for (const id of Object.keys(p))
    gsap.to(p, { [id]: 1, ease: "none", scrollTrigger: { trigger: `#${id}`, start: "top top", end: "bottom bottom", scrub: tenang || (sentuhan && id === "keahlian") ? true : 0.5 } });

  /* ---------- Layar awal: Setip menghapus coretan sampai halaman depan terlihat ---------- */
  const layar = $(".layar-awal"), balonBesar = $(".setip-besar .balon");
  const kAwal = buatHapusan($<HTMLCanvasElement>(".coretan"));
  const zigzag = (k: ReturnType<typeof buatHapusan>, x0: number, y0: number, l: number, t: number, r: number, baris: number, miring = 0.6) => (u: number) => {
    const b = Math.min(baris - 1, Math.floor(u * baris)), f = u * baris - b;
    const x = x0 + (b % 2 ? 1 - f : f) * l, y = y0 + ((b + f * miring + (1 - miring) / 2) / baris) * t;
    k.sapu(x, y, r);
    return [x, y];
  };
  const gerakBesar = { sibuk: true };
  let bukaTirai = () => {}; const tiraiTerbuka = new Promise<void>((r) => (bukaTirai = r));
  const pembuka = (langsung: boolean) => {
    akar.classList.add("mulai");
    const selesai = () => { layar.style.display = "none"; gerakBesar.sibuk = false; balonBesar.textContent = celetuk.sampul; balonBesar.classList.add("tampak"); bukaTirai(); };
    if (langsung) { selesai(); return; }
    kAwal.ulang(); layar.classList.add("terbuka"); // latar dipindah ke kanvas, jadi yang terhapus memperlihatkan halaman
    const w = innerWidth, h = innerHeight, baris = Math.max(4, Math.round(h / 150)), N = baris * 80;
    const sapu = zigzag(kAwal, -30, 0, w + 60, h, (h / baris) * 0.74, baris, 0), rumah = besar.getBoundingClientRect(), o = { u: 0 };
    const cs = $<HTMLCanvasElement>(".serbuk"), xs = cs.getContext("2d")!; cs.width = w; cs.height = h;
    const serbuk: { x: number; y: number; vx: number; vy: number; a: number; w: string }[] = [];
    let ke = 0;
    const taruh = (q: number[]) => gsap.set(besar, { x: q[0] - rumah.left - rumah.width * 0.5, y: Math.min(h - rumah.height * 0.8, q[1] - rumah.height * 0.6) - rumah.top });
    taruh([-rumah.width, h / baris / 2]);
    const jatuh = () => {
      xs.clearRect(0, 0, w, h); xs.lineWidth = 5; xs.lineCap = "round";
      for (const s of serbuk) { s.vy += 0.55; s.x += s.vx; s.y += s.vy; s.a += 0.15; if (s.y > h + 20) continue; xs.strokeStyle = s.w; xs.beginPath(); xs.moveTo(s.x, s.y); xs.lineTo(s.x + Math.cos(s.a) * 9, s.y + Math.sin(s.a) * 9); xs.stroke(); }
    };
    const tl = gsap.timeline({ delay: 0.5, onComplete: selesai }).to(o, {
      u: 1, duration: 2.5, ease: "sine.inOut",
      onUpdate() {
        let q: number[] | null = null; const tuju = Math.round(o.u * N);
        while (ke <= tuju) q = sapu(ke++ / N);
        if (q) { taruh(q); gsap.set(besar, { rotation: Math.sin(o.u * 70) * 9 }); for (let i = 0; i < 3; i++) serbuk.push({ x: q[0], y: q[1] + 40, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 7, a: Math.random() * 6, w: ["#f7a3b5", "#ee7f98", "#5b6072"][i] }); }
        jatuh();
      },
    }).to(".coretan", { opacity: 0, duration: 0.25 }).to(besar, { x: 0, y: 0, rotation: 0, duration: 0.65, ease: "back.out(1.3)", onUpdate: jatuh }, "<");
    // Kalau pengunjung tidak sabar, percepat.
    for (const n of ["wheel", "touchmove", "pointerdown", "keydown"]) window.addEventListener(n, () => tl.timeScale(4), { ...dengar, once: true });
  };

  /* ---------- Kontak: nama yang bisa diwarnai ---------- */
  const kNama = $<HTMLCanvasElement>(".nama-cat canvas"), cat = buatCat(kNama, FONT), tombolHapus = $<HTMLButtonElement>("[data-hapus-warna]");
  let sudahDicat = false;
  const goresan2 = (u: number): [number, number] => [LEBAR_NAMA * (-0.02 + 1.02 * u), TINGGI_NAMA * (0.5 + 0.33 * Math.sin(u * 34) * (0.75 + 0.25 * Math.sin(u * 9)))];
  const catContoh = () => {
    if (sudahDicat) return; sudahDicat = true;
    const o = { u: 0 }; let ke = 0; const N = 420;
    if (tenang) { for (let i = 0; i <= N; i++) cat.kuas(...goresan2(i / N)); cat.angkat(); return; }
    gsap.to(o, { u: 1, duration: 2.4, ease: "sine.inOut", onUpdate() { while (ke <= o.u * N) cat.kuas(...goresan2(ke++ / N)); }, onComplete: () => cat.angkat() });
  };
  $("#kontak .lekat").addEventListener("pointermove", (e) => { if (!hapusan) cat.kuas(...cat.keGambar(e)); }, dengar);
  for (const n of ["pointerup", "pointercancel", "pointerleave"] as const) $("#kontak .lekat").addEventListener(n, () => cat.angkat(), dengar);

  /* Menghapus warna: Setip meloncat ke nama, menggosok dengan kepalanya, lalu bersalto kembali ke garis footer.
     x, y = letak ujung kepalanya di layar. */
  let hapusan: { x: number; y: number; putar: number; skala: number; tl: gsap.core.Timeline } | null = null;
  const kRemah = $<HTMLCanvasElement>(".remah-cat"), KEPALA = 0.2; // KEPALA = letak puncak kepala, dari atas badannya
  const akhiriHapusan = (mendarat: boolean) => {
    if (!hapusan) return; const x = hapusan.x; hapusan.tl.kill(); hapusan = null;
    cat.kosongkan(); kRemah.width = kRemah.height = 0; tombolHapus.disabled = false; teman.style.transformOrigin = "";
    jalanTeman.x = x - tata.teman.kiri - tata.teman.lebar / 2; jalanTeman.v = 0; jalanTeman.jadwal = waktu + 4;
    if (mendarat) bereaksi(giliran("bersih", reaksi.bersih));
  };
  tombolHapus.addEventListener("click", () => {
    if (hapusan) return;
    const k = cat.daerah(); if (!k) { bereaksi(reaksi.kosong[0]); return; }
    if (tenang) { cat.kosongkan(); bereaksi(giliran("bersih", reaksi.bersih)); return; }
    hapusRasa(); cat.angkat(); tombolHapus.disabled = true; balon.classList.remove("tampak");
    // Digosok naik turun sambil bergeser ke kanan, hanya di daerah yang berwarna.
    const x0 = Math.max(0, k.x0 - 25), x1 = Math.min(LEBAR_NAMA, k.x1 + 25);
    const gosokan = Math.max(3, Math.ceil((x1 - x0) / 62)), N = gosokan * 14, lama = 0.55 + gosokan * 0.17;
    const tepi = Array.from({ length: gosokan }, (_, i) => cat.tinggiHuruf(x0 + ((x1 - x0) * (i + 0.5)) / gosokan));
    // Ujung tiap gosokan disamakan dengan awal gosokan berikutnya, supaya kepalanya tidak melompat.
    for (let i = 1; i < gosokan; i++) { const j = i % 2 ? 0 : 1; tepi[i][j] = tepi[i - 1][j] = (j ? Math.max : Math.min)(tepi[i][j], tepi[i - 1][j]); }
    const titik = (u: number): [number, number] => { const g = u * gosokan, b = Math.floor(g), f = g - b, s = f * f * (3 - 2 * f); const px = x0 + (x1 - x0) * u, [y0, y1] = tepi[Math.min(gosokan - 1, b)]; return [px, y0 + 8 + (b % 2 ? s : 1 - s) * (y1 - y0 - 16)]; };
    const layarDari = (q: [number, number]) => { const r = kNama.getBoundingClientRect(); return [r.left + (q[0] / LEBAR_NAMA) * r.width, r.top + (q[1] / TINGGI_NAMA) * r.height]; };
    const T = tata.teman, skala = Math.min(1.7, Math.max(1.15, (kNama.clientHeight * 0.62) / T.tinggi)), dasar = () => [innerWidth, innerHeight];
    const rumah = () => { const [, H] = dasar(), naik = Math.max(0, window.scrollY + H - tata.kaki - 18); return T.atas - naik + T.tinggi * KEPALA; };
    const o = { u: 0, a: 0, b: 0 }, awal = { x: T.kiri + jalanTeman.x + T.lebar / 2, y: rumah() }; let ke = 0;
    const h = hapusan = { x: awal.x, y: awal.y, putar: 0, skala: 1, tl: gsap.timeline({ onComplete: () => akhiriHapusan(true) }) };
    teman.style.transformOrigin = `50% ${KEPALA * 100}%`;
    // Remah penghapus: merah muda dan sedikit warna yang ikut terangkat.
    const induk = kRemah.getBoundingClientRect(), xr = kRemah.getContext("2d")!; kRemah.width = induk.width; kRemah.height = induk.height;
    const remah: { x: number; y: number; vx: number; vy: number; a: number; w: string }[] = [], banyak = media.matches ? 1 : 2, batasY = tata.kaki - tata.atas[kini];
    const gambarRemah = () => {
      xr.clearRect(0, 0, kRemah.width, kRemah.height); xr.lineWidth = 4; xr.lineCap = "round";
      for (const s of remah) {
        if (s.y < batasY - 3 || s.vy < 0) { s.vy += 0.5; s.x += s.vx; s.y = Math.min(batasY - 3, s.y + s.vy); s.a += 0.14; } // menumpuk di garis footer
        xr.strokeStyle = s.w; xr.beginPath(); xr.moveTo(s.x, s.y); xr.lineTo(s.x + Math.cos(s.a) * 7, s.y + Math.sin(s.a) * 3); xr.stroke();
      }
    };
    const mulus = (t: number) => t * t * (3 - 2 * t);
    h.tl.to(o, { a: 1, duration: 0.62, ease: "power1.inOut", onUpdate() {
      const [tx, ty] = layarDari(titik(0)), e = mulus(o.a); h.x = awal.x + (tx - awal.x) * e; h.y = awal.y + (ty - awal.y) * e - Math.sin(o.a * Math.PI) * 70; h.putar = 206 * e; h.skala = 1 + (skala - 1) * e;
    } }).to(o, { u: 1, duration: lama, ease: "sine.inOut", onUpdate() {
      const lamaX = h.x, tuju = Math.round(o.u * N); let q = titik(o.u);
      while (ke <= tuju) { q = titik(ke++ / N); cat.kuas(q[0], q[1], true); }
      const [px, py] = layarDari(q); h.x = px; h.y = py; h.putar = 206 + Math.sin(o.u * gosokan * Math.PI) * 9 + (px - lamaX) * 0.4; h.skala = skala * (1 - Math.abs(Math.cos(o.u * gosokan * Math.PI)) * 0.05);
      for (let i = 0; i < banyak; i++) remah.push({ x: px - induk.left, y: py - induk.top, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 5, a: Math.random() * 6, w: Math.random() < 0.6 ? ["#f7a3b5", "#ee7f98"][i % 2] : WARNA[Math.floor(Math.random() * WARNA.length)] });
      gambarRemah();
    } }).add(() => { cat.angkat(); cat.kosongkan(); awal.x = h.x; awal.y = h.y; }).to(o, { b: 1, duration: 0.7, ease: "power1.inOut", onUpdate() {
      // Bersalto pulang, mendarat di garis footer.
      const [min, maks] = daerah("kontak", innerWidth), tx = T.kiri + jepit(awal.x - T.kiri - T.lebar / 2, min, maks) + T.lebar / 2, e = mulus(o.b);
      h.x = awal.x + (tx - awal.x) * e; h.y = awal.y + (rumah() - awal.y) * e - Math.sin(o.b * Math.PI) * 60; h.putar = 206 + 154 * e; h.skala = skala + (1 - skala) * e; gambarRemah();
    } }).to(kRemah, { opacity: 0, duration: 0.25 }).set(kRemah, { clearProps: "opacity" });
  }, { signal: batal.signal });

  ScrollTrigger.create({ trigger: ".nama-cat", start: "top 60%", once: true, onEnter: catContoh });

  /* ---------- Perjalanan: pulpen menggoreskan garis ---------- */
  const jalur = $(".jalur"), goresan = $$<SVGPathElement>(".goresan"), pulpen = $<SVGGElement>(".pulpen"), titikJalan = $$(".jalur li");
  const N = 900, contoh = titikSepanjang(garisPerjalanan, N);
  const mulai = perjalanan.map((_, i) => { const x = 120 + i * 560; return Math.max(0, contoh.findIndex((q) => q.x >= x - 4)) / N; });
  goresan.forEach((g) => (g.style.strokeDasharray = "1002"));
  let kamX = 0, skalaJalur = 1, lamaJ = -1;
  const ukurJalur = () => { skalaJalur = Math.min(1, (window.innerHeight * 0.8) / 640, window.innerWidth < 700 ? 0.82 : 1); lamaJ = -1; };
  const gambarJalur = (dt: number) => {
    const u = jepit(p.perjalanan * 1.04), q = contoh[Math.round(u * N)];
    const lebar = window.innerWidth, tuju = Math.min(60, lebar * (lebar < 700 ? 0.42 : 0.55) - q.x * skalaJalur);
    kamX = lamaJ < 0 || tenang ? tuju : kamX + (tuju - kamX) * Math.min(1, dt * 4);
    jalur.style.transform = `translate3d(${kamX.toFixed(1)}px,0,0) scale(${skalaJalur})`;
    if (u === lamaJ) return; lamaJ = u;
    goresan.forEach((g) => (g.style.strokeDashoffset = `${1001 * (1 - u)}`));
    pulpen.setAttribute("transform", `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(Math.sin(u * 140) * 6).toFixed(1)})`);
    titikJalan.forEach((l, i) => l.classList.toggle("tampak", u >= mulai[i] + 0.012));
  };

  /* ---------- Setip: berkeliling sendiri, mengikuti scroll, dan bereaksi saat dipencet ---------- */
  const balon = $(".teman .balon"), jarum = $(".jarum"), catatan = $(".catatan"), tautan = $$<HTMLAnchorElement>(".penggaris a"), tabNama = $(".tab-nama"), tabKe = $(".tab-ke"), suara = $("[data-suara]");
  const svgTeman = $<SVGElement>(".teman .setip"), svgBesar = $<SVGElement>(".setip-besar .setip"), gerakTeman = rangka(svgTeman), gerakUtama = rangka(svgBesar), pupilPotret = $<SVGGElement>(".potret .pupil");
  const jumlahKeahlian = $$(".henti").length;
  let waktu = 0, scrollLama = window.scrollY, diam = 0, ucap = "", berubah = -99, kini = -1, lambai = 0, sapa = 0, waktuCatatan = 0, tidur = false, ausLama = -1, cvTampak = false, tombolCvKanan = 0;
  const kursor = { x: innerWidth / 2, y: innerHeight / 2 };
  window.addEventListener("pointermove", (e) => { kursor.x = e.clientX; kursor.y = e.clientY; }, dengar);
  const lirik = (x: number, y: number): [number, number] => { const dx = kursor.x - x, dy = kursor.y - y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); return [(dx / d) * k, (dy / d) * k]; };
  const letak = (e: HTMLElement, nilai: string) => { if (e.style.transform !== nilai) e.style.transform = nilai; };

  /* Balon ucapan digeser supaya selalu utuh di layar, ekornya tetap menunjuk ke Setip. */
  const lebarBalon = new Map<HTMLElement, [string, number]>();
  const aturBalon = (e: HTMLElement, tengah: number, kiriInduk: number, min: number, maks: number) => {
    const kunci = `${e.textContent}|${maks - min}`; let l = lebarBalon.get(e);
    if (l?.[0] !== kunci) { e.style.maxWidth = `${Math.min(230, maks - min).toFixed(0)}px`; l = [kunci, e.offsetWidth]; lebarBalon.set(e, l); } // diukur hanya saat ucapannya berganti
    const x = jepit(tengah - l[1] * 0.72, min, Math.max(min, maks - l[1]));
    e.style.translate = `${(x - kiriInduk).toFixed(1)}px 0`; e.style.setProperty("--ekor", `${jepit(tengah - x, 24, l[1] - 26).toFixed(0)}px`);
  };

  /* Berjalan ke kiri dan kanan. Kaki melangkah sesuai jarak, jadi tidak terpeleset. */
  const pejalan = (langkah: number) => ({ x: 0, v: 0, fase: 0, hadap: 1, tuju: 0, jadwal: 0, loncat: -9, langkah });
  const berjalan = (q: ReturnType<typeof pejalan>, t: number, dt: number, min: number, maks: number, lebar: number, tahan: boolean, ikut: number | null) => {
    if (tenang) { q.x = maks; return 0; }
    const luar = q.x < min - 2 || q.x > maks + 2;
    if (tahan) q.tuju = q.x;
    else if (ikut !== null) { q.tuju = ikut; q.jadwal = t + 1.3; }
    else if (t > q.jadwal) {
      const r = maks - min; let ke = min + Math.random() * r;
      if (Math.abs(ke - q.x) < r * 0.2) ke = q.x + (q.x - min > r / 2 ? -1 : 1) * r * 0.45;
      q.tuju = ke; q.jadwal = t + Math.abs(ke - q.x) / q.langkah + 1.4 + Math.random() * 3.2;
      if (Math.random() < 0.3) q.loncat = t; // sesekali meloncat kecil sebelum jalan
    }
    if (!tahan) q.tuju = jepit(q.tuju, min, maks);
    const cepat = ikut !== null || luar ? q.langkah * 5 : q.langkah;
    q.v += (jepit((q.tuju - q.x) * 5, -cepat, cepat) - q.v) * Math.min(1, dt * 9); q.x += q.v * dt;
    if (Math.abs(q.v) > 8) q.hadap = q.v < 0 ? -1 : 1;
    q.fase += Math.abs(q.v * dt) * 0.085 * (90 / lebar);
    return Math.min(1, Math.abs(q.v) / q.langkah);
  };
  const jalanTeman = pejalan(media.matches ? 58 : 92), jalanBesar = pejalan(media.matches ? 60 : 80);
  /** Daerah jalan Setip di tiap bagian, dihitung dari sudut kanan bawah. Tulisan dan tombol dihindari. */
  const daerah = (id: string, W: number): [number, number] => {
    const penuh = (media.matches ? 12 : 46) - tata.teman.kiri;
    if (sentuhan && id === "keahlian" && !tanpa3d()) return media.matches ? [Math.min(0, batasPanah + 12 - tata.teman.kiri), 0] : [-W * 0.42, batasPanah - 12 - tata.teman.lebar - tata.teman.kiri];
    if (media.matches) return [id === "kontak" ? tata.hapus - tata.teman.kiri : penuh, 0]; // di Kontak, tombol hapus di kiri jangan sampai tertutup
    return id === "tentang" ? [penuh, -W * 0.42] : id === "proses" ? [penuh, 0] : id === "perjalanan" ? [-W * 0.22, 0] : id === "keahlian" ? [-W * 0.42, 0] : [penuh * 0.55, 0];
  };

  let batasPanah = 0; // tepi tombol panah Keahlian di layar sentuh: kanan kalau tegak, kiri kalau dimiringkan
  const ukurPanah = () => { const k = $(".panah-keahlian"); batasPanah = k.offsetLeft + (media.matches ? k.offsetWidth : 0); };

  /* Emosi: dipilih sesuai bagian yang sedang dibuka, bergantian tiap dipencet. */
  let rasa: { nama: Reaksi[0]; kata: string; mulai: number; svg: SVGElement | null } | null = null, pencetan: number[] = [];
  const urut: Record<string, number> = {};
  const giliran = (kunci: string, daftar: Reaksi[], mulai = 0) => { const n = urut[kunci] ?? 0; urut[kunci] = n + 1; return daftar[(mulai + n) % daftar.length]; };
  const hapusRasa = () => { if (!rasa) return; if (rasa.svg) pasangWajah(rasa.svg, null); rasa = null; ucap = ""; };
  const bereaksi = (paksa?: Reaksi) => {
    if (hapusan) return; // sedang sibuk menghapus
    const id = seksi[Math.max(0, kini)].id, t = waktu, i = Math.round(p.proyek * proyek.length);
    pencetan = [...pencetan.filter((x) => t - x < 6), t];
    let r = paksa;
    if (!r && tidur) r = reaksi.bangun[0];
    if (!r && sentuhan && pencetan.length === 4 && isiArahan(id)) r = ["mikir", isiArahan(id)];
    if (!r && pencetan.length >= 6) { r = giliran("terus", reaksi.terus); pencetan = []; }
    if (!r && id === "proyek") { const sendiri = i ? proyek[i - 1].reaksi : undefined; r = giliran(`proyek${i}`, sendiri ? [sendiri, ...reaksi.proyek.slice(1)] : reaksi.proyek); }
    r ??= id === "proses" ? giliran(`proses${Math.floor(p.proses * 4)}`, reaksi.proses, Math.min(3, Math.floor(p.proses * 4))) : giliran(id, reaksi[id]);
    hapusRasa(); diam = 0;
    const svg = id === "sampul" ? svgBesar : id === "proyek" && !tanpa3d() ? null : svgTeman;
    if (svg) pasangWajah(svg, r[0]);
    rasa = { nama: r[0], kata: r[1], mulai: t, svg }; suara.textContent = `Setip: ${r[1]}`;
  };
  $$("[data-setip]").forEach((b) => b.addEventListener("click", () => bereaksi(), { signal: batal.signal }));

  /* Petunjuk dari Setip di layar sentuh. `mulai` diisi saat ia sudah sampai di tempatnya dan balonnya terbuka. */
  let pesan: { id: string; kata: string; mulai: number; y: number } | null = null, pesanSelesai = -99, bingung = false, tibaDi = 0;
  const sudahDiberi = new Set<string>(), diingatkan: Record<string, number> = {};
  const isiArahan = (id: string) => (tanpa3d() ? "" : arahan[id === "tentang" && p.tentang > 0.5 ? "tentangLanjut" : id === "keahlian" && p.keahlian > 1 - 1 / jumlahKeahlian ? "keahlianAkhir" : id] ?? "");
  const aturPesan = (id: string, t: number, y: number, H: number) => {
    if (pesan) {
      const umur = pesan.mulai < 0 ? 0 : t - pesan.mulai;
      // Hilang setelah sempat dibaca, atau lebih cepat kalau pengunjung sudah melakukannya.
      if (pesan.id !== id || rasa || umur > 5.5 || (umur > 1.8 && Math.abs(y - pesan.y) > H * 0.3)) { pesan = null; pesanSelesai = t; }
      return;
    }
    const kata = isiArahan(id); if (!kata || rasa || hapusan || tidur || lari || t - pesanSelesai < 0.8) return;
    const kali = diingatkan[id] ?? 0, lama = id === "tentang" ? 7 : id === "proyek" ? 14 : 10, macet = bingung || (kali < 2 && t - pesanSelesai > 4 && diam > lama * (kali + 1) && !akar.querySelector("dialog[open]"));
    if (macet && !bingung) diingatkan[id] = kali + 1;
    const baru = !sudahDiberi.has(kata) && id !== "sampul" && id !== "proyek" && kata !== arahan.tentangLanjut && t - tibaDi > 0.7 && diam > 0.15;
    if (!macet && !baru) return;
    bingung = false; sudahDiberi.add(kata);
    if (id === "sampul" || id === "proyek") { const d = diam; bereaksi(["mikir", kata]); diam = d; pesanSelesai = t; } // di sini Setipnya lain, jadi lewat balon reaksinya
    else { pesan = { id, kata, mulai: -1, y }; jalanTeman.loncat = t; }
  };
  if (sentuhan) {
    // Memencet-mencet bagian layar yang bukan tombol, tanda pengunjung mencari cara lanjut.
    let mulai: [number, number, number] | null = null, ketukan: number[] = [];
    window.addEventListener("touchstart", (e) => { mulai = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, e.timeStamp] : null; }, dengar);
    window.addEventListener("touchend", (e) => {
      if (!mulai) return; const c = e.changedTouches[0], ketuk = Math.hypot(c.clientX - mulai[0], c.clientY - mulai[1]) < 14 && e.timeStamp - mulai[2] < 450; mulai = null;
      if (!ketuk || (e.target as Element).closest?.("a, button, dialog, .nama-cat")) return;
      ketukan = [...ketukan.filter((x) => e.timeStamp - x < 3500), e.timeStamp];
      if (ketukan.length >= 3) { ketukan = []; bingung = !pesan; }
    }, dengar);
  }
  let arahGulir = 0, jarakGulir = 0, balikGulir: number[] = [];
  const cekBolakBalik = (geser: number, t: number, H: number) => {
    if (!geser) return; const a = Math.sign(geser);
    if (a !== arahGulir) { if (jarakGulir > H * 0.1) balikGulir = [...balikGulir.filter((x) => t - x < 7), t]; arahGulir = a; jarakGulir = 0; }
    jarakGulir += Math.abs(geser); if (balikGulir.length >= 4) { balikGulir = []; bingung = true; }
  };

  const bicara = (s: string, t: number, tampak = t - berubah < 5.5) => { if (s !== ucap) { ucap = s; berubah = t; tampak = true; if (s) { balon.textContent = s; sapa = t + 2; } } balon.classList.toggle("tampak", !!s && tampak); };
  const temani = (t: number, dt: number, y: number, W: number, H: number) => {
    waktu = t;
    const geser = y - scrollLama, laju = Math.abs(geser) / Math.max(dt, 0.004); scrollLama = y;
    diam = laju > 25 ? 0 : diam + dt; if (sentuhan) cekBolakBalik(geser, t, H);
    if (tidur !== (diam > 26 && !tenang && !rasa)) { tidur = !tidur; teman.classList.toggle("tidur", tidur); }

    // Bagian yang sedang dibuka.
    let i = 0; tata.atas.forEach((a, j) => { if (a <= y + H * 0.5) i = j; });
    const id = seksi[i].id, akhir = tata.atas[i + 1] ?? tata.atas[i] + tata.tinggi[i], dalam = jepit((y + H * 0.5 - tata.atas[i]) / (akhir - tata.atas[i]));
    if (!media.matches) jarum.style.top = `${(((i + dalam) / seksi.length) * 100).toFixed(1)}%`;
    if (i !== kini) {
      hapusRasa(); akhiriHapusan(false); tibaDi = t; bingung = false; balikGulir = [];
      if (kini >= 0) { catatan.textContent = tautan[i].textContent; catatan.classList.remove("tampak"); void catatan.offsetWidth; catatan.classList.add("tampak"); waktuCatatan = t; }
      kini = i; tautan.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); akar.dataset.bagian = id;
      tabNama.textContent = tautan[i].textContent; tabKe.textContent = `${i + 1}/${seksi.length}`;
    }
    if (t - waktuCatatan > 3.2) catatan.classList.remove("tampak");
    if (rasa && t - rasa.mulai > LAMA_EMOSI) hapusRasa();
    const aus = Math.round(jepit(y / tata.total) * 50) / 50; if (aus !== ausLama) { ausLama = aus; teman.style.setProperty("--aus", String(aus)); }

    if (sentuhan && !gerakBesar.sibuk && !panggung.some((s) => s.id === id && !s.adegan)) aturPesan(id, t, y, H);

    if (id === "sampul") {
      const b = tata.besar, sibuk = gerakBesar.sibuk, r = rasa, g = r ? gaya(r.nama, t - r.mulai) : t - jalanBesar.loncat < 0.45 ? gaya("loncat", t - jalanBesar.loncat) : null;
      const j = sibuk ? 0 : berjalan(jalanBesar, t, dt, b.min, b.maks, b.lebar, !!r || diam < 2.2, null), x = jalanBesar.x;
      if (!sibuk) { letak(besar, `translate3d(${x.toFixed(1)}px,0,0)`); const k = r?.kata ?? celetuk.sampul; if (balonBesar.textContent !== k) { balonBesar.textContent = k; balonBesar.classList.toggle("reaksi", !!r); } aturBalon(balonBesar, b.kiri + x + b.lebar / 2, b.kiri + x, 12, W - 12); }
      gerakUtama({ fase: sibuk ? t * 14 : jalanBesar.fase, jalan: tenang ? 0 : sibuk ? 0.9 : j, lambai: sibuk || r || j > 0.2 ? 0 : 1, lirik: sibuk ? [0.6, 0.9] : j > 0.35 ? [jalanBesar.hadap, 0.1] : lirik(b.kiri + x + b.lebar / 2, b.atas - y + b.tinggi * 0.3), t: tenang ? 0 : t, gaya: g });
      return;
    }
    if (id === "proyek" && !tanpa3d()) return; // di sini yang tampil Setip 3D

    if (hapusan) {
      const h = hapusan, T = tata.teman;
      letak(teman, `translate3d(${(h.x - T.kiri - T.lebar / 2).toFixed(1)}px,${(h.y - T.atas - T.tinggi * KEPALA).toFixed(1)}px,0) rotate(${h.putar.toFixed(1)}deg) scale(${h.skala.toFixed(3)})`);
      gerakTeman({ fase: t * 21, jalan: 0.85, lambai: 0, lirik: [Math.sin(t * 9) * 0.6, -0.8], t, gaya: null }); diam = 0; balon.classList.remove("tampak"); return;
    }
    const [min, maks] = daerah(id, W), putaran = (y / (H * 2.2)) % 2, ikut = laju > 25 ? maks + (min - maks) * (putaran < 1 ? putaran : 2 - putaran) : null;
    const j = berjalan(jalanTeman, t, dt, min, maks, tata.teman.lebar, !!rasa || tidur, pesan ? maks : ikut), x = jalanTeman.x;
    // Di halaman terakhir Setip berdiri di atas garis footer.
    const naik = id === "kontak" ? Math.max(0, y + H - tata.kaki - 18) : 0;
    letak(teman, `translate3d(${x.toFixed(1)}px,${(-naik).toFixed(1)}px,0)`);
    const tengah = tata.teman.kiri + x + tata.teman.lebar / 2;
    // Di HP, balonnya menyingkir ke kanan selama tombol unduh CV terlihat.
    if (balon.classList.contains("samping")) balon.style.setProperty("--lebar", `${Math.min(236, tata.teman.kiri + x - 13 - (id === "keahlian" ? batasPanah + 9 : 12)).toFixed(0)}px`);
    else if (balon.textContent) aturBalon(balon, tengah, tata.teman.kiri + x, media.matches ? (cvTampak ? Math.min(tombolCvKanan + 8, W - 130) : 12) : 34, W - 10);
    lambai += ((t < sapa && j < 0.35 && !tidur && !rasa ? 1 : 0) - lambai) * Math.min(1, dt * 7);
    gerakTeman({ fase: jalanTeman.fase, jalan: j, lambai, lirik: j > 0.35 ? [jalanTeman.hadap, 0.1] : lirik(tengah, H - naik - tata.teman.tinggi * 0.7), t: tenang ? 0 : t, gaya: rasa ? gaya(rasa.nama, t - rasa.mulai) : t - jalanTeman.loncat < 0.45 ? gaya("loncat", t - jalanTeman.loncat) : null });
    if (id === "tentang" && p.tentang < 0.9) { const r = pupilPotret.getBoundingClientRect(), [a, b] = lirik(r.left + r.width / 2, r.top); pupilPotret.setAttribute("transform", `translate(${(a * 3.5).toFixed(1)} ${(b * 1.6).toFixed(1)})`); }

    // Ucapan.
    const belumJadi = !tanpa3d() && panggung.some((s) => s.id === id && !s.adegan);
    if (rasa || tidur || belumJadi) balon.classList.remove("samping");
    if (rasa) { bicara(rasa.kata, t, true); return; }
    if (tidur) { bicara("Zzz", t, true); return; }
    if (belumJadi) { bicara(petunjukSetip.tunggu, t, true); return; }
    if (pesan) {
      // Ia lari dulu ke pinggir kanan, baru bicara dari samping. Di layar yang dimiringkan, balonnya tetap di atas kepala.
      if (pesan.mulai < 0 && (tenang || Math.abs(x - maks) < 14)) { pesan.mulai = t; pesan.y = y; balon.classList.toggle("samping", media.matches); balon.style.translate = ""; balon.style.maxWidth = ""; lebarBalon.delete(balon); }
      if (pesan.mulai >= 0) { bicara(pesan.kata, t, true); return; }
    }
    if (media.matches) { bicara("", t, true); return; } // di HP Setip hanya bicara kalau perlu
    bicara(id === "tentang" ? celetuk.tentang[p.tentang > 0.48 ? 1 : 0] : id === "proses" ? celetuk.langkah[Math.min(3, Math.floor(p.proses * 4))]
      : id === "perjalanan" ? celetuk.perjalanan : id === "keahlian" ? celetuk.keahlian : id === "kontak" ? celetuk.kontak : "", t);
  };

  /* ---------- Teks yang bergantian ---------- */
  const judulTentang = $(".tentang-judul"), lekatTentang = $(".tentang .lekat");
  const langkah = $$(".langkah > div"), kelompok = $$(".kelompok > div"), kartu = $$(".kartu"), balon3d = $(".balon-3d"), tombol = $$<HTMLButtonElement>(".tombol button"), nomor = $(".nomor"), setip3d = $(".setip-3d");
  // Kartu yang tidak tampak dibuat tidak bisa diklik. Tanpa 3D semuanya tampil bersamaan, jadi semuanya aktif.
  const pilih = (el: HTMLElement[], i: number) => { const semua = tanpa3d(); el.forEach((e, j) => { const a = i === j; e.classList.toggle("tampak", a); if (e.inert !== (!a && !semua)) e.inert = !a && !semua; }); };
  let pergiLama = -1, pudarLama = -1, tujuan = -1, kartuLama = -2, lari: gsap.core.Timeline | null = null, posisiLari = 0;
  const ukurBalon = { l: 0, t: 0, kiri: 0, kanan: 0, atas: 0 }; // ukuran balon dan batas kartu, diukur hanya saat berganti
  const ukurKartu = () => {
    const kt = kartu.find((c) => c.classList.contains("tampak"));
    ukurBalon.l = balon3d.offsetWidth; ukurBalon.t = balon3d.offsetHeight; ukurBalon.kiri = 40; ukurBalon.kanan = innerWidth - 12; ukurBalon.atas = 1e4;
    if (kt && media.matches) { ukurBalon.kiri = 12; ukurBalon.atas = kt.offsetTop - 26; }
    else if (kt?.classList.contains("di-kiri")) ukurBalon.kiri = kt.offsetLeft + kt.offsetWidth + 22; else if (kt) ukurBalon.kanan = kt.offsetLeft - 22;
  };
  /* Garis tepi kartu mengikuti ukuran kartunya. Pulpen berjalan di garis yang sama. */
  const ukurTepi = () => {
    const ukuran = kartu.map((k) => [k.offsetWidth, k.offsetHeight]);
    kartu.forEach((k, i) => {
      const [w, h] = ukuran[i], a = 1.5, b = w - 1.5, c = h - 1.5;
      const d = `M${a + 6} ${a}H${b - 10}Q${b} ${a} ${b} ${a + 10}V${c - 7}Q${b} ${c} ${b - 7} ${c}H${a + 12}Q${a} ${c} ${a} ${c - 12}V${a + 6}Q${a} ${a} ${a + 7} ${a}`;
      k.querySelector(".tepi-kartu path")!.setAttribute("d", d); k.style.setProperty("--garis", `path("${d}")`);
    });
  };
  let kelompokRemah: (() => number) | null = null;
  const panah = $$<HTMLButtonElement>(".panah-keahlian button");
  let panahLama = -1;
  const teks = () => {
    pilih(langkah, Math.min(3, Math.floor(p.proses * 4)));
    pilih(kelompok, kelompokRemah?.() ?? Math.min(kelompok.length - 1, Math.floor(p.keahlian * kelompok.length))); // judulnya berganti bersama remahnya
    const ik = keahlianKe(), akhirK = ik === kelompok.length - 1;
    if (ik !== panahLama) {
      panahLama = ik; panah[0].disabled = ik === 0; panah[1].setAttribute("aria-label", akhirK ? "Lanjut ke proyek" : "Keahlian berikutnya");
    }
    // Dari Tentang ke Proses: judul menyingkir, kertas memenuhi layar, lalu jadi halaman berikutnya.
    const pergi = jepit((p.tentang - 0.8) / 0.1), pudar = tanpa3d() ? 0 : jepit((p.tentang - 0.965) / 0.035);
    if (pergi !== pergiLama) { pergiLama = pergi; judulTentang.style.setProperty("--pergi", pergi.toFixed(3)); judulTentang.inert = pergi === 1 && !tanpa3d(); }
    if (pudar !== pudarLama) { pudarLama = pudar; lekatTentang.style.opacity = pudar ? String(1 - pudar) : ""; lekatTentang.style.visibility = pudar >= 0.97 ? "hidden" : ""; }
    // Selama Setip berlari ke tujuan, kartu yang cuma dilewati tidak ikut muncul.
    const x = p.proyek * (kartu.length - 1), i = Math.round(x), dekat = Math.abs(x - i) < 0.33 && (tujuan < 0 || i === tujuan), di = tujuan < 0 ? i : tujuan;
    pilih(kartu, dekat ? i : -1);
    const kata = rasa && !rasa.svg ? rasa.kata : dekat ? (i ? proyek[i - 1].celetuk : "Yuk, saya antar.") : "";
    if (kata && balon3d.textContent !== kata) { balon3d.textContent = kata; kartuLama = -2; }
    balon3d.classList.toggle("tampak", !!kata);
    if (kartuLama !== (dekat ? i : -1)) { kartuLama = dekat ? i : -1; ukurKartu(); }
    const akhir = di === kartu.length - 1, isiNomor = di ? `${di}${media.matches ? "/" : " dari "}${proyek.length}` : "", label = akhir ? "Ke kontak" : "Berikutnya";
    tombol[0].disabled = di === 0; if (tombol[1].textContent !== label) tombol[1].textContent = label; if (nomor.textContent !== isiNomor) nomor.textContent = isiNomor;
  };

  /* Keahlian di layar sentuh: satu ketukan, geseran, atau usapan mengganti satu halaman. */
  let tujuK = -1, tungguK = 0;
  const keahlianKe = () => (tujuK >= 0 ? tujuK : jepit(Math.floor(p.keahlian * kelompok.length), 0, kelompok.length - 1));
  const geserKeahlian = (d: number) => {
    if (melompat) return;
    const s = document.getElementById("keahlian")!, y = window.scrollY, atas = s.offsetTop, bawah = atas + s.offsetHeight;
    // -1 = bagian sebelum Keahlian, panjang daftar = bagian sesudahnya. Kalau halamannya baru masuk separuh, dirapikan dulu.
    const di = y < atas ? -1 : y > bawah - innerHeight ? kelompok.length : keahlianKe(), ke = di + d;
    if (ke < -1 || ke > kelompok.length) return;
    if (ke >= 0 && ke < kelompok.length) { tujuK = ke; clearTimeout(tungguK); tungguK = window.setTimeout(() => (tujuK = -1), 1100); }
    const top = ke < 0 ? atas - innerHeight : ke === kelompok.length ? bawah : atas + s.querySelectorAll<HTMLElement>(".henti")[ke].offsetTop;
    window.scrollTo({ top, behavior: tenang ? "instant" : "smooth" });
  };
  // Usapan ke arah mana pun dibaca sendiri, jadi luncuran halaman tidak bisa melewati beberapa keahlian sekaligus.
  if (sentuhan) {
    let awal: [number, number] | null = null;
    const l = $("#keahlian .lekat");
    l.addEventListener("touchstart", (e) => { awal = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, dengar);
    l.addEventListener("touchend", (e) => {
      if (!awal || tanpa3d()) return; const dx = e.changedTouches[0].clientX - awal[0], dy = e.changedTouches[0].clientY - awal[1]; awal = null;
      const jauh = Math.abs(dx) > Math.abs(dy) ? dx : dy; if (Math.abs(jauh) > 32) geserKeahlian(jauh < 0 ? 1 : -1);
    }, dengar);
  }
  panah.forEach((b) => b.addEventListener("click", () => geserKeahlian(Number(b.dataset.putar)), { signal: batal.signal }));

  /* Sebelumnya dan Berikutnya: Setip berlari ke perhentian itu, halaman mengikuti larinya. */
  const berhentiLari = () => { lari?.kill(); lari = null; tujuan = -1; };
  const kunjungi = (i: number) => {
    const k = seksi.findIndex((s) => s.id === "proyek"), n = kartu.length - 1, ke = jepit(i, 0, n), rentang = tata.tinggi[k] - innerHeight;
    const gulir = (q: number) => window.scrollTo({ top: tata.atas[k] + q * rentang, behavior: "instant" });
    if (tenang || tanpa3d()) { gulir(ke / n); return; }
    const dari = lari ? posisiLari : henti(p.proyek), jarak = Math.abs(ke - dari), arah = Math.sign(ke - dari), o = { q: jepit((window.scrollY - tata.atas[k]) / rentang), s: dari };
    lari?.kill(); tujuan = ke; posisiLari = dari;
    lari = gsap.timeline({ onComplete: berhentiLari });
    if (jarak > 0.02) lari.to(o, { q: scrollUntuk(dari + arah * 0.002), duration: 0.12, ease: "none", onUpdate: () => gulir(o.q) })
      .to(o, { s: ke, duration: 3.3 * jarak ** 0.75, ease: "sine.inOut", onUpdate() { posisiLari = o.s; const s = Math.abs(o.s - ke) < 0.002 ? ke - arah * 0.002 : o.s; o.q = scrollUntuk(s); gulir(o.q); } });
    lari.to(o, { q: ke / n, duration: 0.35, ease: "sine.out", onUpdate: () => gulir(o.q) });
  };
  const geserProyek = (d: number) => { const di = tujuan < 0 ? Math.round(p.proyek * (kartu.length - 1)) : tujuan; if (di + d >= kartu.length) lompat("kontak"); else if (di + d >= 0) kunjungi(di + d); };
  tombol.forEach((b) => b.addEventListener("click", () => geserProyek(Number(b.dataset.geser)), { signal: batal.signal }));
  // Pengunjung yang menggulir sendiri selalu menang.
  for (const n of ["wheel", "touchstart", "keydown"]) window.addEventListener(n, (e) => { if (lari && !(e.target as Element).closest?.(".tombol")) berhentiLari(); }, dengar);
  // Di HP, layar proyek juga bisa digeser ke samping.
  let sentuh: [number, number] | null = null;
  const lekatProyek = $("#proyek .lekat");
  lekatProyek.addEventListener("touchstart", (e) => { sentuh = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, dengar);
  lekatProyek.addEventListener("touchend", (e) => {
    if (!sentuh) return; const dx = e.changedTouches[0].clientX - sentuh[0], dy = e.changedTouches[0].clientY - sentuh[1]; sentuh = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) geserProyek(dx < 0 ? 1 : -1);
  }, dengar);

  /* ---------- Pintasan: halaman dibalik seperti buku, tanpa menggulung ---------- */
  const mendarat: Record<string, number> = { tentang: 0.6, proses: 0.04, perjalanan: 0.12, keahlian: 0.5 / kelompok.length }; // berhenti saat isinya sudah terlihat
  const sapuan = $(".sapuan"), gerakSapuan = rangka($<SVGElement>(".sapuan .setip"));
  let melompat = false;
  const pindahKe = (id: string) => {
    berhentiLari();
    const s = document.getElementById(id); if (!s) return;
    window.scrollTo({ top: s.offsetTop + (tanpa3d() ? 0 : mendarat[id] ?? 0) * Math.max(0, s.offsetHeight - innerHeight), behavior: "instant" });
    ScrollTrigger.update(); if (!tenang) ScrollTrigger.getAll().forEach((x) => x.getTween()?.progress?.(1)); lamaJ = -1; scrollLama = window.scrollY;
    paksa = true; for (let i = 0; i < 2; i++) detak(gsap.ticker.time, 16); paksa = false; // gambar dulu halaman tujuannya, baru dibalik
    const j = s.querySelector<HTMLElement>("h1, h2"), l = s.querySelector<HTMLElement>(".lekat"); if (j) { j.tabIndex = -1; j.focus({ preventScroll: true }); } if (l && document.activeElement !== j) { l.tabIndex = -1; l.focus({ preventScroll: true }); }
  };
  const lompat = (id: string) => {
    if (melompat) return;
    if (tenang) { pindahKe(id); return; }
    melompat = true;
    const maju = seksi.findIndex((s) => s.id === id) > kini;
    if (document.startViewTransition) {
      document.documentElement.dataset.balik = maju ? "maju" : "mundur";
      const v = document.startViewTransition(() => pindahKe(id));
      v.finished.finally(() => { melompat = false; delete document.documentElement.dataset.balik; });
      return;
    }
    // Browser lama: Setip menyapu layar.
    const o = { f: 0 };
    gsap.timeline({ onUpdate: () => gerakSapuan({ fase: o.f, jalan: 1, lambai: 0, lirik: [1, 0], t: 0 }), onComplete: () => { melompat = false; sapuan.style.visibility = "hidden"; } })
      .set(sapuan, { visibility: "visible", xPercent: -115 }).to(o, { f: 16, duration: 1.1, ease: "none" }, 0)
      .to(sapuan, { xPercent: 0, duration: 0.42, ease: "power2.inOut" }, 0).add(() => pindahKe(id)).to(sapuan, { xPercent: 125, duration: 0.5, ease: "power2.inOut" }, "+=0.1");
  };
  $$<HTMLAnchorElement>("a[data-lompat]").forEach((a) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); tutup(a.closest("dialog")); lompat(a.hash.slice(1)); }, { signal: batal.signal }));

  /* ---------- Jendela kecil: unduh CV dan daftar isi ---------- */
  const dialogCv = akar.querySelector<HTMLDialogElement>(".dialog-cv"), daftar = $<HTMLDialogElement>(".daftar"), jendela = [dialogCv, daftar].filter((d) => !!d);
  // Browser lama yang belum mengenal <dialog> tetap mendapat jendelanya, hanya tanpa latar gelap.
  const buka = (d: HTMLDialogElement | null) => { if (d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); } };
  const tutup = (d: HTMLDialogElement | null) => { if (d) { if (typeof d.close === "function") d.close(); else d.removeAttribute("open"); } };
  const pembawa = dialogCv?.querySelector<SVGElement>(".setip"), gerakPembawa = pembawa && rangka(pembawa); if (pembawa) pasangWajah(pembawa, "senang");
  for (const d of jendela) {
    const o = { signal: batal.signal, passive: false } as const, tahan = (e: Event) => { if (e.target === d || d.scrollHeight <= d.clientHeight) e.preventDefault(); }; // halaman di belakangnya tidak ikut tergulir
    d.addEventListener("wheel", tahan, o); d.addEventListener("touchmove", tahan, o);
    d.addEventListener("click", (e) => { if (e.target === d) tutup(d); }, dengar);
  }
  $$("[data-tutup]").forEach((b) => b.addEventListener("click", () => { const d = b.closest("dialog"); tutup(d); if (d === dialogCv) bereaksi(reaksi.batal[0]); }, dengar));
  const tombolCv = akar.querySelector<HTMLButtonElement>("[data-buka-cv]"); if (tombolCv) tombolCv.inert = true;
  tombolCv?.addEventListener("click", () => buka(dialogCv), dengar);
  $(".tab-isi").addEventListener("click", () => buka(daftar), dengar);
  dialogCv?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setTimeout(() => { tutup(dialogCv); if (a.hasAttribute("data-unduh")) bereaksi(reaksi.unduh[0]); }, 60), dengar));
  const taruhCv = (x: number, y: number, putar: number, tampak: boolean) => {
    if (!tombolCv) return;
    if (tampak !== cvTampak) { cvTampak = tampak; tombolCv.classList.toggle("tampak", tampak); tombolCv.inert = !tampak; tombolCvKanan = x + tombolCv.offsetWidth; }
    if (tampak) tombolCv.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${putar.toFixed(4)}rad)`;
  };

  /* ---------- Salin email, dan kabar kalau internet terputus ---------- */
  const salin = akar.querySelector<HTMLButtonElement>("[data-salin]");
  salin?.addEventListener("click", async () => {
    const teks = salin.dataset.teks ?? (salin.dataset.teks = salin.textContent ?? "");
    try { await navigator.clipboard.writeText(salin.dataset.salin!); salin.textContent = "tersalin"; } catch { salin.textContent = "gagal, salin manual"; }
    setTimeout(() => (salin.textContent = teks), 2200);
  }, { signal: batal.signal });
  const kabar = $(".kabar"), cekSinyal = () => { kabar.hidden = navigator.onLine; };
  window.addEventListener("online", cekSinyal, dengar); window.addEventListener("offline", cekSinyal, dengar); cekSinyal();
  if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {}); // tanpa ini situs tetap jalan

  /* ---------- 3D ---------- */
  const panggung: { kanvas: HTMLCanvasElement; id: string; adegan?: Adegan; tampak: boolean }[] =
    $$<HTMLCanvasElement>("canvas[data-adegan]").map((kanvas) => ({ kanvas, id: kanvas.closest("section")!.id, tampak: false }));
  const intip = new IntersectionObserver((e) => e.forEach((x) => { const q = panggung.find((s) => s.kanvas === x.target); if (q) q.tampak = x.isIntersecting; }));
  panggung.forEach((s) => intip.observe(s.kanvas));
  let mesin: typeof import("./tiga/panggung") | null = null, bisaTurun = true, berat = 0, rerata = 16, dasar = 16, hitung = 0, selaDt = 0, paksa = false;
  (async () => {
    await document.fonts.load(`800 80px ${FONT}`).catch(() => {});
    const m = await import("./tiga/panggung");
    if (mati) return;
    if (!m.siapkanMesin()) { akar.classList.add("tanpa-3d"); if (tombolCv) tombolCv.inert = false; pergiLama = pudarLama = -1; ScrollTrigger.refresh(); cat.ukur(); catContoh(); return; }
    mesin = m;
    const lemah = m.perangkatLemah(), napas = () => new Promise<void>((r) => setTimeout(r, 0));
    const buat: Record<string, () => Promise<Adegan>> = {
      tentang: async () => (await import("./tiga/adeganPesawat")).buatAdeganPesawat(FONT, taruhCv),
      proses: async () => (await import("./tiga/adeganWarung")).buatAdeganWarung(),
      keahlian: async () => {
        const r = (await import("./tiga/adeganRemah")).buatAdeganRemah(FONT, lemah, sentuhan), k = $<HTMLCanvasElement>('[data-adegan="remah"]'); let x: number | null = null;
        const aspek = k.clientWidth / k.parentElement!.clientHeight; r.ukuran!(aspek); r.kamera.aspect = aspek; r.kamera.updateProjectionMatrix(); await r.siapkan(napas);
        kelompokRemah = () => { const n = r.kelompok(); return n < 0 ? 0 : n; };
        k.addEventListener("pointerdown", (e) => { x = e.clientX; k.setPointerCapture(e.pointerId); }, dengar);
        k.addEventListener("pointermove", (e) => { if (x !== null) { r.putar(e.clientX - x); x = e.clientX; } }, dengar);
        for (const n of ["pointerup", "pointercancel"]) k.addEventListener(n, () => (x = null), dengar);
        return r;
      },
      proyek: async () => (await import("./tiga/adeganProyek")).buatAdeganProyek({
        napas, lemah,
        emosi: () => (rasa && !rasa.svg ? { nama: rasa.nama, umur: waktu - rasa.mulai } : null),
        batasBawah: (i) => -1 + (2 * ((kartu[i]?.offsetHeight ?? 300) + 112)) / lekatProyek.clientHeight, // di HP, bangunan berdiri tepat di atas kartunya
        taruhBalon: (x, y, tinggi) => {
          // Balon mengikuti kepala Setip, tetapi tidak pernah masuk ke area kartu.
          const u = ukurBalon, bx = jepit(x - u.l / 2, u.kiri, Math.max(u.kiri, u.kanan - u.l)), by = Math.max(u.t + 54, Math.min(y - 14, u.atas));
          balon3d.style.translate = `${bx.toFixed(1)}px ${by.toFixed(1)}px`; balon3d.style.setProperty("--ekor", `${jepit(x - bx, 24, u.l - 34).toFixed(0)}px`);
          setip3d.style.transform = `translate3d(${(x - 40).toFixed(1)}px,${y.toFixed(1)}px,0) scale(${Math.max(0.62, (tinggi * 0.62) / 80).toFixed(3)},${Math.max(0.5, tinggi / 100).toFixed(3)})`;
        },
      }),
    };
    // Dibangun satu per satu, bagian yang sedang dibuka didahulukan. Yang lain menunggu layar awal selesai.
    const antre = [...panggung];
    while (antre.length) {
      if (antre.length < panggung.length) await tiraiTerbuka;
      const n = antre.findIndex((s) => s.id === akar.dataset.bagian), [s] = antre.splice(Math.max(0, n), 1), a = await buat[s.id]();
      if (mati) return;
      await napas(); await m.panaskan(a); await napas(); if (mati) return;
      // Digambar sekali tanpa disaring, supaya bentuknya sudah terkirim ke kartu grafis sebelum dibutuhkan.
      const disaring: { frustumCulled: boolean }[] = [];
      a.scene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; disaring.push(o); } });
      // Di bagian proyek, tiap perhentian didatangi satu per satu, diakhiri di awal jalan.
      for (let i = s.id === "proyek" ? kartu.length - 1 : 0; i >= 0; i--) { m.lukis(s.kanvas, a, () => a.gambar(i / (kartu.length - 1), 0, 0, 0)); await napas(); if (mati) return; }
      disaring.forEach((o) => { o.frustumCulled = true; });
      s.adegan = a; await napas();
    }
    ukurKartu(); akar.classList.add("siap-3d");
  })();

  const detak = (t: number, ms: number) => {
    const dt = Math.min(0.1, ms / 1000), y = window.scrollY, W = innerWidth, H = innerHeight; // dibaca sekali di awal, sebelum ada yang diubah
    temani(t, dt, y, W, H); teks();
    const id = akar.dataset.bagian!;
    if (id === "kontak" || y + H > tata.kaki - H) cat.gambar();
    if (id === "perjalanan" || lamaJ < 0) gambarJalur(dt);
    if (dialogCv?.open) gerakPembawa?.({ fase: 0, jalan: 0, lambai: 1, lirik: [0, 0], t: tenang ? 0 : t });
    if (!mesin || jendela.some((d) => d.hasAttribute("open"))) return;
    // Perangkat yang kewalahan diberi gambar 3D yang lebih ringan, bukan gerakan yang patah-patah.
    // "dasar" = kecepatan layar perangkat itu sendiri, karena mode hemat baterai di HP memang hanya 30 gambar per detik.
    if (ms < 250 && bisaTurun && akar.classList.contains("siap-3d")) {
      rerata += (ms - rerata) * 0.06; if (id === "sampul") dasar = Math.max(8, Math.min(34, rerata));
      berat = rerata > Math.max(21, dasar * 1.25) ? berat + dt : 0;
      if (berat > 1) { berat = 0; rerata = dasar; bisaTurun = mesin.ringankan(); }
    }
    // Saat tidak ada yang digulir, cukup digambar sepertiga waktunya.
    selaDt += dt; const jeda = Math.max(mesin.jedaGambar(), diam > 1.5 && !lari && !panggung.some((s) => s.tampak && s.adegan?.sibuk?.()) ? (id === "proyek" ? 2 : 3) : 1);
    if (!paksa && ++hitung % jeda) return;
    const sela = Math.min(0.12, selaDt); selaDt = 0;
    for (const s of panggung) {
      const a = s.adegan;
      // Halaman Proses menunggu di bawah kertas Tentang; belum terlihat berarti belum perlu digambar.
      if (!s.tampak || !a || (s.id === "proses" && p.tentang < 0.95) || (s.id === "tentang" && p.tentang > 0.999)) continue;
      mesin.lukis(s.kanvas, a, () => a.gambar(p[s.id], tenang ? 0 : t, sela, tenang ? 0 : Math.floor(t * 5)));
    }
  };
  gsap.ticker.add(detak);

  const layarSentuh = window.matchMedia("(hover: none)").matches;
  let lebarLama = 0, tunggu = 0;
  // Di HP, bilah alamat yang naik turun bukan perubahan ukuran layar.
  const ukur = () => { if (innerWidth === lebarLama && layarSentuh) return; lebarLama = innerWidth; ukurJalur(); cat.ukur(); ukurTata(); ukurTepi(); ukurKartu(); };
  ScrollTrigger.addEventListener("refresh", ukurTata); ukurTata();
  const pengawas = new ResizeObserver(() => { ukurTata(); ukurPanah(); }); pengawas.observe(document.body);
  const pengawasKartu = new ResizeObserver(() => { ukurTepi(); ukurKartu(); }); kartu.forEach((k) => pengawasKartu.observe(k)); // garis tepi selalu pas, juga setelah huruf selesai dimuat
  // tinggi halaman berubah, misalnya saat huruf selesai dimuat
  document.fonts.ready.then(() => { if (mati) return; lebarLama = innerWidth; ukurJalur(); cat.ukur(); ScrollTrigger.refresh(); ukurTata(); ukurTepi(); ukurPanah(); pembuka(tenang || window.scrollY > 200); });
  window.addEventListener("resize", () => { clearTimeout(tunggu); tunggu = window.setTimeout(ukur, 180); }, dengar);

  return () => { mati = true; batal.abort(); intip.disconnect(); pengawas.disconnect(); pengawasKartu.disconnect(); gsap.ticker.remove(detak); ScrollTrigger.removeEventListener("refresh", ukurTata); lari?.kill(); };
}
