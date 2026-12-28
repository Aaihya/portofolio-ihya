import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { celetuk, perjalanan, proyek } from "@/data/isi";
import { babak, masukDari } from "./babak";
import { buatCat, LEBAR_NAMA, TINGGI_NAMA } from "./cat";
import { buatHapusan } from "./hapus";
import { rangka } from "./setip";
import type { Adegan } from "./tiga/panggung";

gsap.registerPlugin(ScrollTrigger);

const FONT = '"Shantell Sans Variable"';
const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mulus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Menghidupkan seluruh halaman. Mengembalikan fungsi untuk membersihkannya. */
export function jalankan(akar: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => akar.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...akar.querySelectorAll<T>(s)];
  const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const henti = new AbortController();
  const dengar = { signal: henti.signal, passive: true } as const;
  let mati = false;

  /* Tiap bagian punya dua angka: p = isi bagian itu, k = transisi keluar. Keduanya 0 sampai 1. */
  const bab = babak.map((b, i) => ({ ...b, i, el: $(`#${b.id}`), lekat: $(`#${b.id} > .lekat`) }));
  const satuan = () => bab[0].lekat.offsetHeight / 100 || innerHeight / 100;
  const mulaiIsi = (b: (typeof bab)[number]) => b.el.offsetTop + b.awal * masukDari(b.i) * satuan();
  const akhirIsi = (b: (typeof bab)[number]) => mulaiIsi(b) + b.isi * satuan();
  const p: Record<string, number> = {}, k: Record<string, number> = {};
  const datar = () => akar.classList.contains("tanpa-3d");
  for (const b of bab) {
    p[b.id] = k[b.id] = 0;
    const scrub = tenang ? true : 0.5;
    if (b.isi) gsap.to(p, { [b.id]: 1, ease: "none", scrollTrigger: { trigger: b.el, start: () => mulaiIsi(b), end: () => akhirIsi(b), scrub, invalidateOnRefresh: true } });
    if (b.keluar) gsap.to(k, { [b.id]: 1, ease: "none", scrollTrigger: { trigger: b.el, start: () => akhirIsi(b), end: () => akhirIsi(b) + b.keluar * 0.93 * satuan(), scrub, invalidateOnRefresh: true } });
  }

  /* ---------- Layar awal: Setip menghapus coretan sampai halaman depan terlihat ---------- */
  const layar = $(".layar-awal"), besar = $(".setip-besar"), balonBesar = $(".setip-besar .balon");
  const kAwal = buatHapusan($<HTMLCanvasElement>(".coretan"));
  const zigzag = (k: ReturnType<typeof buatHapusan>, x0: number, y0: number, l: number, t: number, r: number, baris: number, miring = 0.6) => (u: number) => {
    const b = Math.min(baris - 1, Math.floor(u * baris)), f = u * baris - b;
    const x = x0 + (b % 2 ? 1 - f : f) * l, y = y0 + ((b + f * miring + (1 - miring) / 2) / baris) * t;
    k.sapu(x, y, r);
    return [x, y];
  };
  const gerakBesar = { sibuk: true, sapa: 0 };
  const pembuka = (langsung: boolean) => {
    akar.classList.add("mulai");
    const selesai = () => { layar.style.display = "none"; akar.classList.add("beres"); gerakBesar.sibuk = false; gerakBesar.sapa = 1; balonBesar.textContent = celetuk.sampul; balonBesar.classList.add("tampak"); };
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
  $("#kontak .lekat").addEventListener("pointermove", (e) => { if (k.proyek > 0.97 || datar()) cat.kuas(...cat.keGambar(e)); }, dengar);
  for (const n of ["pointerup", "pointercancel", "pointerleave"] as const) $("#kontak .lekat").addEventListener(n, () => cat.angkat(), dengar);
  tombolHapus.addEventListener("click", () => {
    const o = { u: 0 }; let ke = 0; const N = 200, sapu = (u: number): [number, number] => { const b = Math.min(4, Math.floor(u * 5)), f = u * 5 - b; return [LEBAR_NAMA * (b % 2 ? 1 - f : f), TINGGI_NAMA * (b + 0.5) / 5]; };
    cat.angkat(); gsap.to(o, { u: 1, duration: tenang ? 0 : 0.9, ease: "none", onUpdate() { while (ke <= o.u * N) cat.kuas(...sapu(ke++ / N), true); }, onComplete: () => cat.angkat() });
  }, { signal: henti.signal });

  /* ---------- Perjalanan: pulpen menggoreskan garis ---------- */
  const jalur = $(".jalur"), goresan = $$<SVGPathElement>(".goresan"), pulpen = $<SVGGElement>(".pulpen"), titikJalan = $$(".jalur li");
  const panjang = goresan[0].getTotalLength(), N = 900;
  const contoh = Array.from({ length: N + 1 }, (_, i) => goresan[0].getPointAtLength((i / N) * panjang));
  const mulai = perjalanan.map((_, i) => { const x = 120 + i * 560; return Math.max(0, contoh.findIndex((q) => q.x >= x - 4)) / N; });
  goresan.forEach((g) => (g.style.strokeDasharray = `${panjang + 10}`));
  let kamX = 0, skalaJalur = 1, lamaJ = -1;
  const ukurJalur = () => { skalaJalur = Math.min(1, (window.innerHeight * 0.8) / 640, window.innerWidth < 700 ? 0.82 : 1); lamaJ = -1; };
  const gambarJalur = (dt: number) => {
    const u = jepit(p.perjalanan * 1.04), q = contoh[Math.round(u * N)];
    const lebar = window.innerWidth, tuju = Math.min(60, lebar * (lebar < 700 ? 0.42 : 0.55) - q.x * skalaJalur);
    kamX = lamaJ < 0 || tenang ? tuju : kamX + (tuju - kamX) * Math.min(1, dt * 4);
    jalur.style.transform = `translate3d(${kamX.toFixed(1)}px,0,0) scale(${skalaJalur})`;
    if (u === lamaJ) return; lamaJ = u;
    goresan.forEach((g) => (g.style.strokeDashoffset = `${panjang * (1 - u)}`));
    pulpen.setAttribute("transform", `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(Math.sin(u * 140) * 6).toFixed(1)})`);
    titikJalan.forEach((l, i) => l.classList.toggle("tampak", u >= mulai[i] + 0.012));
  };

  /* ---------- Transisi antarbagian ---------- */
  const lekat = Object.fromEntries(bab.map((b) => [b.id, b.lekat])) as Record<string, HTMLElement>, halamanDepan = $(".halaman-sampul"), langkahEl = $(".langkah");
  const hapusan = { aktif: false, x: 0, y: 0 };
  const sudahLewat: Record<string, boolean> = {};
  const lembut = (id: string, o: { transform?: string; opacity?: number; clip?: string; origin?: string; filter?: string }) => {
    const s = lekat[id].style, lewat = k[id] >= 1;
    if (sudahLewat[id] !== lewat) { sudahLewat[id] = lewat; s.visibility = lewat ? "hidden" : ""; }
    if (lewat) return;
    s.transform = o.transform ?? ""; s.opacity = o.opacity === undefined ? "" : String(o.opacity); s.clipPath = o.clip ?? ""; s.transformOrigin = o.origin ?? ""; s.filter = o.filter ?? "";
  };
  // Bentuk halaman saat terlipat jadi pesawat: 8 titik kotak menuju 8 titik pesawat, dalam persen.
  const KOTAK = [[0, 0], [50, 0], [100, 0], [100, 50], [100, 100], [50, 100], [0, 100], [0, 50]], PESAWAT = [[0, 16], [50, 33], [100, 50], [100, 50], [100, 50], [54, 67], [9, 86], [21, 50]];
  const goyah = (n: number) => Math.sin(n * 1.7) * 0.6 + Math.sin(n * 4.1 + 1) * 0.4;
  const transisi = () => {
    if (datar()) { for (const b of bab) { b.lekat.removeAttribute("style"); } return; }
    if (tenang) { for (const b of bab) if (b.keluar) lembut(b.id, { opacity: 1 - mulus(0.3, 0.8, k[b.id]) }); if (k.proyek > 0.7) catContoh(); return; }

    // 1. Halaman depan terlipat jadi pesawat kertas, lalu terbang keluar layar.
    const a = k.sampul, l = mulus(0, 0.42, a), t = mulus(0.34, 1, a);
    if (a > 0) {
      halamanDepan.style.clipPath = `polygon(${KOTAK.map(([x, y], i) => `${(x + (PESAWAT[i][0] - x) * l).toFixed(2)}% ${(y + (PESAWAT[i][1] - y) * l).toFixed(2)}%`).join(",")})`;
      halamanDepan.style.setProperty("--lipat", l.toFixed(3));
    } else { halamanDepan.style.clipPath = ""; halamanDepan.style.setProperty("--lipat", "0"); }
    lembut("sampul", a > 0 ? { transform: `translate(${(t * 86).toFixed(2)}vw,${(-t * 46 + Math.sin(t * Math.PI) * 20).toFixed(2)}vh) rotate(${(-l * 13 - Math.sin(t * Math.PI) * -12 - t * 14).toFixed(2)}deg) scale(${(1 - l * 0.62 - t * 0.2).toFixed(3)})`, filter: l > 0.02 && innerWidth > 899 ? "drop-shadow(0 0 1.5px #23294a) drop-shadow(0 0 1.5px #23294a) drop-shadow(0 26px 14px #0b3a2a55)" : "" } : {});

    // 2. Kertas perkenalan sudah memenuhi layar, tinggal menjadi halaman berikutnya.
    lembut("tentang", { opacity: 1 - mulus(0.05, 0.85, k.tentang) });

    // 3. Kamera masuk ke kertas kuning di papan warung.
    langkahEl.style.opacity = String(1 - mulus(0, 0.25, k.proses));
    lembut("proses", { opacity: 1 - mulus(0.9, 1, k.proses) });

    // 4. Halaman kuning dihapus baris demi baris.
    const h = jepit((k.perjalanan - 0.04) / 0.94), baris = 5, b = Math.min(baris - 1, Math.floor(h * baris)), f = h * baris - b, w = innerWidth, tg = lekat.perjalanan.offsetHeight, hb = tg / baris;
    hapusan.aktif = h > 0 && h < 1;
    if (hapusan.aktif) {
      const ganjil = b % 2 === 1, x = (ganjil ? 1 - f : f) * (w + 120) - 60, y0 = b * hb, y1 = (b + 1) * hb, titik: string[] = [];
      const tepi = (px: number, y: number, n: number) => `${px.toFixed(1)}px ${(y + (y <= 0 || y >= tg ? 0 : goyah(px * 0.03 + n) * 9)).toFixed(1)}px`;
      const dari = ganjil ? 0 : w, L = 14; // sisi yang belum terhapus di baris ini
      for (let i = 0; i <= L; i++) titik.push(tepi(dari + (x - dari) * (i / L), y0, b));             // tepi atas sisa baris
      for (let i = 1; i < 7; i++) { const g = i / 7; titik.push(`${(x + Math.sin(g * Math.PI) * (ganjil ? -1 : 1) * hb * 0.42 + goyah(i * 3) * 5).toFixed(1)}px ${(y0 + (y1 - y0) * g).toFixed(1)}px`); } // ujung hapusan
      const seberang = ganjil ? w : 0;
      for (let i = 0; i <= L; i++) titik.push(tepi(x + (seberang - x) * (i / L), y1, b + 1));         // batas dengan baris di bawahnya
      titik.push(`${seberang}px ${tg}px`, `${dari}px ${tg}px`);
      hapusan.x = jepit(x, 30, w - 30); hapusan.y = (y0 + y1) / 2;
      lembut("perjalanan", { clip: `polygon(${titik.join(",")})` });
    } else lembut("perjalanan", {});

    // 5. Halaman direbahkan ke belakang sampai jadi lantai dunia proyek.
    const r = k.keahlian;
    lembut("keahlian", r > 0 ? { transform: `perspective(${Math.round(innerHeight * 1.7)}px) rotateX(${(mulus(0, 1, r) * 66).toFixed(2)}deg) scale(${(1 + mulus(0, 0.6, r) * 0.25).toFixed(3)})`, opacity: 1 - mulus(0.22, 0.72, r), origin: "50% 72%" } : {});

    // 6. Halaman terakhir dibalik ke atas, seperti buku berspiral.
    const q = mulus(0, 1, k.proyek);
    lekat.proyek.style.setProperty("--bayang", (q * 0.5).toFixed(3));
    lembut("proyek", k.proyek > 0 ? { transform: `perspective(${Math.round(innerHeight * 2.2)}px) rotateX(${(q * 104).toFixed(2)}deg)`, origin: "50% 0" } : {});
    if (k.proyek > 0.7) catContoh();
  };

  /* ---------- Setip yang menemani: benar-benar berjalan bolak-balik mengikuti scroll ---------- */
  const teman = $(".teman"), balon = $(".teman .balon"), jarum = $(".jarum"), catatan = $(".catatan"), tautan = $$<HTMLAnchorElement>(".penggaris a"), seksi = $$("main > section");
  const gerakTeman = rangka($<SVGElement>(".teman .setip")), gerakUtama = rangka($<SVGElement>(".setip-besar .setip"));
  const badanTeman = $<HTMLElement>(".teman .setip"), pupilPotret = $<SVGGElement>(".potret .pupil");
  let scrollLama = window.scrollY, diam = 0, ucap = "", berubah = 0, kini = -1, posX = 0, fase = 0, jalan = 0, lambai = 0, sapa = 0, hadap = 1, waktuCatatan = 0, kerja = 0, titikX = 0, titikY = 0;
  const kursor = { x: innerWidth / 2, y: innerHeight / 2 };
  window.addEventListener("pointermove", (e) => { kursor.x = e.clientX; kursor.y = e.clientY; }, dengar);
  const lirikDari = (el: Element): [number, number] => {
    const r = el.getBoundingClientRect(), dx = kursor.x - (r.left + r.width / 2), dy = kursor.y - (r.top + r.height * 0.3), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
    return [(dx / d) * k, (dy / d) * k];
  };
  const bicara = (s: string, t: number) => { if (s !== ucap) { ucap = s; berubah = t; if (s) { balon.textContent = s; sapa = t + 2; } } balon.classList.toggle("tampak", !!s && t - berubah < 5.5); };
  const temani = (t: number, dt: number) => {
    const y = window.scrollY, geser = y - scrollLama, laju = Math.abs(geser) / Math.max(dt, 0.004); scrollLama = y;
    diam = laju > 25 ? 0 : diam + dt;
    const tidur = diam > 9 && !tenang;
    teman.classList.toggle("tidur", tidur);

    // Jalan bolak-balik. Kaki melangkah sesuai jarak, jadi tidak terpeleset.
    const ruang = innerWidth < 900 || akar.dataset.bagian === "kontak" ? 0 : innerWidth * 0.15, putaran = (y / (innerHeight * 1.5)) % 2;
    const tujuX = -ruang * (putaran < 1 ? putaran : 2 - putaran), lamaX = posX;
    posX += (tujuX - posX) * Math.min(1, dt * 6);
    const dx = posX - lamaX;
    fase += (Math.abs(dx) + (ruang ? 0 : Math.min(9, Math.abs(geser) * 0.12))) * 0.085;
    jalan += (Math.min(1, laju / 220) - jalan) * Math.min(1, dt * (laju > 25 ? 10 : 6));
    if (Math.abs(dx) > 0.25) hadap = dx < 0 ? -1 : 1;
    lambai += ((t < sapa && jalan < 0.35 && !tidur ? 1 : 0) - lambai) * Math.min(1, dt * 7);
    // Saat halaman Perjalanan dihapus, Setip pindah ke ujung hapusan dan bekerja di sana.
    kerja += ((hapusan.aktif ? 1 : 0) - kerja) * Math.min(1, dt * 9);
    if (hapusan.aktif) { titikX += (hapusan.x - titikX) * Math.min(1, dt * 14); titikY += (hapusan.y - titikY) * Math.min(1, dt * 14); }
    const lebarT = teman.offsetWidth, rumahX = teman.offsetLeft + lebarT / 2, rumahY = teman.offsetTop + teman.offsetHeight * 0.5;
    teman.style.transform = `translate3d(${(posX * (1 - kerja) + (titikX - rumahX) * kerja).toFixed(1)}px,${((titikY - rumahY) * kerja).toFixed(1)}px,0) scale(${(1 + kerja * 0.9).toFixed(3)}) rotate(${(kerja * Math.sin(titikX * 0.05) * 9).toFixed(1)}deg)`;
    const arah = lirikDari(badanTeman);
    gerakTeman({ fase: fase + titikX * 0.03 * kerja, jalan: tenang ? 0 : Math.max(jalan * (1 - kerja), kerja * 0.7 * Math.min(1, jalan + 0.15)), lambai, lirik: jalan > 0.35 ? [hadap, 0.1] : arah, t: tenang ? 0 : t });
    if (k.sampul < 1) gerakUtama({ fase: t * 14, jalan: gerakBesar.sibuk && !tenang ? 0.9 : 0, lambai: gerakBesar.sibuk ? 0 : 1, lirik: gerakBesar.sibuk ? [0.6, 0.9] : lirikDari(besar), t: tenang ? 0 : t });
    pupilPotret.setAttribute("transform", (([a, b]) => `translate(${(a * 3.5).toFixed(2)} ${(b * 1.6).toFixed(2)})`)(lirikDari(pupilPotret)));

    const total = document.documentElement.scrollHeight - innerHeight, u = jepit(y / total);
    akar.style.setProperty("--aus", u.toFixed(3));
    const ambang = (j: number) => (j >= bab.length ? total + innerHeight : datar() ? seksi[j].offsetTop - innerHeight * 0.5 : j ? bab[j].el.offsetTop + masukDari(j) * 0.55 * satuan() : 0);
    let i = 0; seksi.forEach((_, j) => { if (y >= ambang(j)) i = j; });
    const s = seksi[i], dalam = jepit((y - ambang(i)) / (ambang(i + 1) - ambang(i)));
    jarum.style.top = `${(((i + dalam) / seksi.length) * 100).toFixed(2)}%`;
    if (i !== kini) {
      // Catatan kecil muncul tiap pindah bagian.
      if (kini >= 0) { catatan.textContent = tautan[i].textContent; catatan.classList.remove("tampak"); void catatan.offsetWidth; catatan.classList.add("tampak"); waktuCatatan = t; }
      kini = i; tautan.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); akar.dataset.bagian = s.id;
    }
    if (t - waktuCatatan > 3.2) catatan.classList.remove("tampak");
    if (tidur) { balon.textContent = ucap = "Zzz"; balon.classList.add("tampak"); berubah = t; return; }
    bicara(s.id === "tentang" ? celetuk.tentang[p.tentang > 0.48 ? 1 : 0] : s.id === "proses" ? celetuk.langkah[Math.min(3, Math.floor(p.proses * 4))]
      : hapusan.aktif ? celetuk.menghapus : s.id === "perjalanan" ? celetuk.perjalanan : s.id === "keahlian" ? celetuk.keahlian : s.id === "kontak" ? celetuk.kontak : "", t);
  };

  /* ---------- Teks yang bergantian ---------- */
  const judulTentang = $(".tentang-judul");
  const langkah = $$(".langkah > div"), kelompok = $$(".kelompok > div"), kartu = $$(".kartu"), balon3d = $(".balon-3d"), tombol = $$<HTMLButtonElement>(".tombol button");
  // Kartu yang tidak tampak dibuat tidak bisa diklik. Tanpa 3D semuanya tampil bersamaan, jadi semuanya aktif.
  const pilih = (el: HTMLElement[], i: number) => { const semua = akar.classList.contains("tanpa-3d"); el.forEach((e, j) => { const a = i === j; e.classList.toggle("tampak", a); if (e.inert !== (!a && !semua)) e.inert = !a && !semua; }); };
  const teks = () => {
    pilih(langkah, Math.min(3, Math.floor(p.proses * 4)));
    pilih(kelompok, Math.min(kelompok.length - 1, Math.floor(p.keahlian * kelompok.length)));
    // Judul Tentang menyingkir saat kertasnya membesar.
    const pergi = jepit((p.tentang - 0.8) / 0.1);
    judulTentang.style.setProperty("--pergi", pergi.toFixed(3)); judulTentang.inert = pergi === 1;
    const x = p.proyek * (kartu.length - 1), i = Math.round(x), dekat = Math.abs(x - i) < 0.33 && (k.keahlian > 0.86 || datar()) && k.proyek < 0.12;
    pilih(kartu, dekat ? i : -1);
    balon3d.classList.toggle("tampak", dekat); if (dekat) balon3d.textContent = i ? proyek[i - 1].celetuk : "Yuk, saya antar.";
    tombol[0].disabled = i === 0; tombol[1].disabled = i === kartu.length - 1;
  };
  const kunjungi = (i: number) => {
    const b = bab.find((x) => x.id === "proyek")!; window.scrollTo({ top: mulaiIsi(b) + (jepit(i, 0, kartu.length - 1) / (kartu.length - 1)) * b.isi * satuan(), behavior: tenang ? "auto" : "smooth" });
  };
  tombol.forEach((b) => b.addEventListener("click", () => kunjungi(Math.round(p.proyek * (kartu.length - 1)) + Number(b.dataset.geser)), { signal: henti.signal }));

  /* ---------- Pintasan: halaman dibalik seperti buku, tanpa menggulung ---------- */
  const mendarat: Record<string, number> = { tentang: 0.6, proses: 0.04, perjalanan: 0.12, keahlian: 0.5 / kelompok.length }; // berhenti saat isinya sudah terlihat
  const sapuan = $(".sapuan"), gerakSapuan = rangka($<SVGElement>(".sapuan .setip"));
  let melompat = false;
  const pindahKe = (id: string) => {
    const b = bab.find((x) => x.id === id)!;
    const tuju = datar() ? b.el.offsetTop : b.i ? Math.max(mulaiIsi(b) + (mendarat[id] ?? 0) * b.isi * satuan(), b.el.offsetTop + masukDari(b.i) * satuan()) : 0;
    window.scrollTo({ top: tuju, behavior: "instant" });
    ScrollTrigger.update(); if (!tenang) ScrollTrigger.getAll().forEach((x) => x.getTween()?.progress(1)); lamaJ = -1; scrollLama = window.scrollY; kerja = 0;
    for (let i = 0; i < 2; i++) detak(gsap.ticker.time, 16); // gambar dulu halaman tujuannya, baru dibalik
    const j = b.el.querySelector<HTMLElement>("h1, h2"); if (j) { j.tabIndex = -1; j.focus({ preventScroll: true }); } if (!j || document.activeElement !== j) { b.lekat.tabIndex = -1; b.lekat.focus({ preventScroll: true }); }
  };
  const lompat = (id: string) => {
    if (melompat) return;
    if (tenang) { pindahKe(id); return; }
    melompat = true;
    const maju = bab.findIndex((b) => b.id === id) > kini;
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
  $$<HTMLAnchorElement>("a[data-lompat]").forEach((a) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); lompat(a.hash.slice(1)); }, { signal: henti.signal }));

  /* ---------- Salin email, dan kabar kalau internet terputus ---------- */
  const salin = akar.querySelector<HTMLButtonElement>("[data-salin]");
  salin?.addEventListener("click", async () => {
    const teks = salin.dataset.teks ?? (salin.dataset.teks = salin.textContent ?? "");
    try { await navigator.clipboard.writeText(salin.dataset.salin!); salin.textContent = "tersalin"; } catch { salin.textContent = "gagal, salin manual"; }
    setTimeout(() => (salin.textContent = teks), 2200);
  }, { signal: henti.signal });
  const kabar = $(".kabar"), cekSinyal = () => { kabar.hidden = navigator.onLine; };
  window.addEventListener("online", cekSinyal, dengar); window.addEventListener("offline", cekSinyal, dengar); cekSinyal();
  if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {}); // tanpa ini situs tetap jalan

  /* ---------- 3D ---------- */
  const panggung: { kanvas: HTMLCanvasElement; id: string; adegan?: Adegan; tampak: boolean }[] =
    $$<HTMLCanvasElement>("canvas[data-adegan]").map((kanvas) => ({ kanvas, id: kanvas.closest("section")!.id, tampak: false }));
  const intip = new IntersectionObserver((e) => e.forEach((x) => { const q = panggung.find((s) => s.kanvas === x.target); if (q) q.tampak = x.isIntersecting; }));
  panggung.forEach((s) => intip.observe(s.kanvas));
  let lukis: ((k: HTMLCanvasElement, a: Adegan, gambar: () => void) => void) | null = null;
  (async () => {
    await document.fonts.load(`800 80px ${FONT}`).catch(() => {});
    const { siapkanMesin, lukis: l } = await import("./tiga/panggung");
    if (mati) return;
    if (!siapkanMesin()) { akar.classList.add("tanpa-3d"); ScrollTrigger.refresh(); cat.ukur(); catContoh(); return; }
    lukis = l;
    const [a, b, c, d] = await Promise.all([import("./tiga/adeganPesawat"), import("./tiga/adeganWarung"), import("./tiga/adeganRemah"), import("./tiga/adeganProyek")]);
    const buat: Record<string, () => Adegan> = {
      pesawat: () => a.buatAdeganPesawat(FONT), warung: b.buatAdeganWarung,
      remah: () => {
        const r = c.buatAdeganRemah(FONT), k = $<HTMLCanvasElement>('[data-adegan="remah"]'); let x: number | null = null;
        k.addEventListener("pointerdown", (e) => { x = e.clientX; k.setPointerCapture(e.pointerId); }, dengar);
        k.addEventListener("pointermove", (e) => { if (x !== null) { r.putar(e.clientX - x); x = e.clientX; } }, dengar);
        for (const n of ["pointerup", "pointercancel"]) k.addEventListener(n, () => (x = null), dengar);
        return r;
      },
      proyek: () => d.buatAdeganProyek((x, y) => {
        // Balon mengikuti kepala Setip, tetapi tidak pernah masuk ke area kartu.
        const kt = kartu.find((c) => c.classList.contains("tampak")), l = balon3d.offsetWidth, sempit = innerWidth < 900;
        let kiri = 40, kanan = innerWidth - 12, bawah = y - 14;
        if (kt && sempit) { kiri = 12; bawah = Math.min(bawah, kt.offsetTop - 26); }
        else if (kt?.classList.contains("di-kiri")) kiri = kt.offsetLeft + kt.offsetWidth + 22; else if (kt) kanan = kt.offsetLeft - 22;
        const bx = jepit(x - l / 2, kiri, Math.max(kiri, kanan - l));
        balon3d.style.left = `${bx.toFixed(1)}px`; balon3d.style.top = `${Math.max(balon3d.offsetHeight + 54, bawah).toFixed(1)}px`;
        balon3d.style.setProperty("--ekor", `${jepit(x - bx, 24, l - 34).toFixed(1)}px`);
      }, (i) => -1 + (2 * ((kartu[i]?.offsetHeight ?? 300) + 112)) / innerHeight), // di HP, bangunan berdiri tepat di atas kartunya
    };
    for (const s of panggung) {
      if (mati) return;
      const a = s.adegan = buat[s.kanvas.dataset.adegan!](), disaring: { frustumCulled: boolean }[] = [];
      // Digambar beberapa kali selagi layar pembuka tampil, supaya kartu grafis sudah siap dan scroll pertama tidak tersendat.
      a.scene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; disaring.push(o); } });
      for (const [x, y] of [[0.5, 0], [0.97, 0.4], [0, 0]]) { await new Promise((r) => setTimeout(r, 20)); if (mati) return; l(s.kanvas, a, () => a.gambar(x, 0, 0, 0, y, 1)); }
      disaring.forEach((o) => { o.frustumCulled = true; });
    }
    akar.classList.add("siap-3d");
  })();

  const detak = (t: number, ms: number) => {
    const dt = Math.min(0.1, ms / 1000);
    transisi(); temani(t, dt); teks();
    if (akar.dataset.bagian === "perjalanan" || k.proses > 0 && k.perjalanan < 1 || lamaJ < 0) gambarJalur(dt);
    if (k.proyek > 0 || datar()) cat.gambar();
    if (lukis) for (const s of panggung) {
      const a = s.adegan, i = bab.findIndex((b) => b.id === s.id), masuk = i ? k[bab[i - 1].id] : 1;
      // Bagian yang masih tertutup atau sudah lewat tidak perlu digambar.
      if (s.tampak && a && masuk > 0 && k[s.id] < 1) lukis(s.kanvas, a, () => a.gambar(p[s.id], tenang ? 0 : t, dt, tenang ? 0 : Math.floor(t * 5), tenang ? 0 : k[s.id], tenang ? 1 : masuk));
    }
  };
  gsap.ticker.add(detak);

  let lebarLama = 0, tunggu = 0;
  const ukur = () => { if (innerWidth === lebarLama && innerWidth < 900) return; lebarLama = innerWidth; ukurJalur(); cat.ukur(); };
  document.fonts.ready.then(() => { if (mati) return; lebarLama = innerWidth; ukurJalur(); cat.ukur(); ScrollTrigger.refresh(); pembuka(tenang || window.scrollY > 200); });
  window.addEventListener("resize", () => { clearTimeout(tunggu); tunggu = window.setTimeout(ukur, 180); }, dengar);

  return () => { mati = true; henti.abort(); intip.disconnect(); gsap.ticker.remove(detak); };
}
