import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { celetuk, perjalanan, proyek } from "@/data/isi";
import { buatHapusan } from "./hapus";
import { rangka } from "./setip";
import type { Adegan } from "./tiga/panggung";

gsap.registerPlugin(ScrollTrigger);

const FONT = '"Shantell Sans Variable"';
const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Menghidupkan seluruh halaman. Mengembalikan fungsi untuk membersihkannya. */
export function jalankan(akar: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(s: string) => akar.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...akar.querySelectorAll<T>(s)];
  const tenang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const henti = new AbortController();
  const dengar = { signal: henti.signal, passive: true } as const;
  let mati = false;

  /* Posisi scroll tiap bagian, 0 sampai 1. */
  const p: Record<string, number> = { tentang: 0, proses: 0, perjalanan: 0, keahlian: 0, proyek: 0 };
  for (const id of Object.keys(p))
    gsap.to(p, { [id]: 1, ease: "none", scrollTrigger: { trigger: `#${id}`, start: "top top", end: "bottom bottom", scrub: tenang ? true : 0.5 } });

  /* ---------- Layar awal: Setip menghapus coretan sampai halaman depan terlihat ---------- */
  const layar = $(".layar-awal"), besar = $(".setip-besar"), balonBesar = $(".setip-besar .balon");
  const kAwal = buatHapusan($<HTMLCanvasElement>(".coretan"), "sampul");
  const zigzag = (k: ReturnType<typeof buatHapusan>, x0: number, y0: number, l: number, t: number, r: number, baris: number, miring = 0.6) => (u: number) => {
    const b = Math.min(baris - 1, Math.floor(u * baris)), f = u * baris - b;
    const x = x0 + (b % 2 ? 1 - f : f) * l, y = y0 + ((b + f * miring + (1 - miring) / 2) / baris) * t;
    k.sapu(x, y, r);
    return [x, y];
  };
  const gerakBesar = { sibuk: true, sapa: 0 };
  const pembuka = (langsung: boolean) => {
    akar.classList.add("mulai");
    const selesai = () => { layar.style.display = "none"; gerakBesar.sibuk = false; gerakBesar.sapa = 1; balonBesar.textContent = celetuk.sampul; balonBesar.classList.add("tampak"); };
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

  /* ---------- Kontak: arang yang digosok ---------- */
  const cArang = $<HTMLCanvasElement>(".arang canvas"), arang = buatHapusan(cArang, "kontak");
  const gosok = (langsung: boolean) => {
    const l = arang.lebar(), t = arang.tinggi(), r = t * 0.125;
    const s = zigzag(arang, l * 0.04, t * 0.16, l * 0.84, t * 0.6, r, 3), o = { u: 0 }; let ke = 0;
    if (langsung) for (let i = 0; i <= 160; i++) s(i / 160);
    else gsap.to(o, { u: 1, duration: 1.8, ease: "sine.inOut", onUpdate() { while (ke <= o.u * 160) s(ke++ / 160); } });
  };
  ScrollTrigger.create({ trigger: ".arang", start: "top 70%", once: true, onEnter: () => gosok(tenang) });
  cArang.addEventListener("pointermove", (e) => { const s = cArang.getBoundingClientRect(); arang.sapu(e.clientX - s.left, e.clientY - s.top, 30); }, dengar);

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

  /* ---------- Setip yang menemani: benar-benar berjalan bolak-balik mengikuti scroll ---------- */
  const teman = $(".teman"), balon = $(".teman .balon"), jarum = $(".jarum"), catatan = $(".catatan"), tautan = $$<HTMLAnchorElement>(".penggaris a"), seksi = $$("main > section");
  const gerakTeman = rangka($<SVGElement>(".teman .setip")), gerakUtama = rangka($<SVGElement>(".setip-besar .setip"));
  const badanTeman = $<HTMLElement>(".teman .setip"), pupilPotret = $<SVGGElement>(".potret .pupil");
  let scrollLama = window.scrollY, diam = 0, ucap = "", berubah = 0, kini = -1, posX = 0, fase = 0, jalan = 0, lambai = 0, sapa = 0, hadap = 1, waktuCatatan = 0;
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
    teman.style.setProperty("--x", `${posX.toFixed(1)}px`);
    const arah = lirikDari(badanTeman);
    gerakTeman({ fase, jalan: tenang ? 0 : jalan, lambai, lirik: jalan > 0.35 ? [hadap, 0.1] : arah, t: tenang ? 0 : t });
    if (y < innerHeight) gerakUtama({ fase: t * 14, jalan: gerakBesar.sibuk && !tenang ? 0.9 : 0, lambai: gerakBesar.sibuk ? 0 : 1, lirik: gerakBesar.sibuk ? [0.6, 0.9] : lirikDari(besar), t: tenang ? 0 : t });
    pupilPotret.setAttribute("transform", (([a, b]) => `translate(${(a * 3.5).toFixed(2)} ${(b * 1.6).toFixed(2)})`)(lirikDari(pupilPotret)));

    const total = document.documentElement.scrollHeight - innerHeight, u = jepit(y / total);
    akar.style.setProperty("--aus", u.toFixed(3));
    let i = 0; seksi.forEach((s, j) => { if (s.offsetTop <= y + innerHeight * 0.5) i = j; });
    const s = seksi[i], akhir = seksi[i + 1]?.offsetTop ?? s.offsetTop + s.offsetHeight, dalam = jepit((y + innerHeight * 0.5 - s.offsetTop) / (akhir - s.offsetTop));
    jarum.style.top = `${(((i + dalam) / seksi.length) * 100).toFixed(2)}%`;
    if (i !== kini) {
      // Catatan kecil muncul tiap pindah bagian.
      if (kini >= 0) { catatan.textContent = tautan[i].textContent; catatan.classList.remove("tampak"); void catatan.offsetWidth; catatan.classList.add("tampak"); waktuCatatan = t; }
      kini = i; tautan.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); akar.dataset.bagian = s.id;
    }
    if (t - waktuCatatan > 3.2) catatan.classList.remove("tampak");
    if (tidur) { balon.textContent = ucap = "Zzz"; balon.classList.add("tampak"); berubah = t; return; }
    bicara(s.id === "tentang" ? celetuk.tentang[p.tentang > 0.48 ? 1 : 0] : s.id === "proses" ? celetuk.langkah[Math.min(3, Math.floor(p.proses * 4))]
      : s.id === "perjalanan" ? celetuk.perjalanan : s.id === "keahlian" ? celetuk.keahlian : "", t);
  };

  /* ---------- Teks yang bergantian ---------- */
  const judulTentang = $(".tentang-judul"), lekatTentang = $(".tentang .lekat");
  const langkah = $$(".langkah > div"), kelompok = $$(".kelompok > div"), kartu = $$(".kartu"), balon3d = $(".balon-3d"), tombol = $$<HTMLButtonElement>(".tombol button");
  // Kartu yang tidak tampak dibuat tidak bisa diklik. Tanpa 3D semuanya tampil bersamaan, jadi semuanya aktif.
  const pilih = (el: HTMLElement[], i: number) => { const semua = akar.classList.contains("tanpa-3d"); el.forEach((e, j) => { const a = i === j; e.classList.toggle("tampak", a); if (e.inert !== (!a && !semua)) e.inert = !a && !semua; }); };
  const teks = () => {
    pilih(langkah, Math.min(3, Math.floor(p.proses * 4)));
    pilih(kelompok, Math.min(kelompok.length - 1, Math.floor(p.keahlian * kelompok.length)));
    // Dari Tentang ke Proses: judul menyingkir, kertas memenuhi layar, lalu jadi halaman berikutnya.
    const pergi = jepit((p.tentang - 0.8) / 0.1);
    judulTentang.style.setProperty("--pergi", pergi.toFixed(3)); judulTentang.inert = pergi === 1;
    lekatTentang.style.opacity = akar.classList.contains("tanpa-3d") ? "" : String(1 - jepit((p.tentang - 0.965) / 0.035));
    lekatTentang.style.visibility = p.tentang > 0.999 && !akar.classList.contains("tanpa-3d") ? "hidden" : "";
    const x = p.proyek * (kartu.length - 1), i = Math.round(x), dekat = Math.abs(x - i) < 0.33;
    pilih(kartu, dekat ? i : -1);
    balon3d.classList.toggle("tampak", dekat); if (dekat) balon3d.textContent = i ? proyek[i - 1].celetuk : "Yuk, saya antar.";
    tombol[0].disabled = i === 0; tombol[1].disabled = i === kartu.length - 1;
  };
  const kunjungi = (i: number) => {
    const s = $("#proyek"); window.scrollTo({ top: s.offsetTop + (jepit(i, 0, kartu.length - 1) / (kartu.length - 1)) * (s.offsetHeight - innerHeight), behavior: tenang ? "auto" : "smooth" });
  };
  tombol.forEach((b) => b.addEventListener("click", () => kunjungi(Math.round(p.proyek * (kartu.length - 1)) + Number(b.dataset.geser)), { signal: henti.signal }));

  /* ---------- Pintasan: langsung pindah tanpa menggulung halaman ---------- */
  const mendarat: Record<string, number> = { tentang: 0.6, proses: 0.04, perjalanan: 0.1, keahlian: 0.5 / kelompok.length }; // berhenti saat isinya sudah terlihat
  const sapuan = $(".sapuan"), gerakSapuan = rangka($<SVGElement>(".sapuan .setip"));
  let melompat = false;
  const pindahKe = (id: string) => {
    const s = document.getElementById(id); if (!s) return;
    window.scrollTo({ top: s.offsetTop + (mendarat[id] ?? 0) * Math.max(0, s.offsetHeight - innerHeight), behavior: "instant" });
    ScrollTrigger.update(); ScrollTrigger.getAll().forEach((x) => x.getTween()?.progress(1)); lamaJ = -1;
    const j = s.querySelector<HTMLElement>("h1, h2"); if (j) { j.tabIndex = -1; j.focus({ preventScroll: true }); }
  };
  const lompat = (id: string) => {
    if (melompat) return;
    if (tenang) { pindahKe(id); return; }
    melompat = true;
    const o = { f: 0 };
    gsap.timeline({ onUpdate: () => gerakSapuan({ fase: o.f, jalan: 1, lambai: 0, lirik: [1, 0], t: 0 }), onComplete: () => { melompat = false; sapuan.style.visibility = "hidden"; } })
      .set(sapuan, { visibility: "visible", xPercent: -115 }).to(o, { f: 16, duration: 1.1, ease: "none" }, 0)
      .to(sapuan, { xPercent: 0, duration: 0.42, ease: "power2.inOut" }, 0).add(() => pindahKe(id)).to(sapuan, { xPercent: 125, duration: 0.5, ease: "power2.inOut" }, "+=0.1");
  };
  $$<HTMLAnchorElement>("a[data-lompat]").forEach((a) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); lompat(a.hash.slice(1)); }, { signal: henti.signal }));

  /* ---------- Salin email, dan kabar kalau internet terputus ---------- */
  const salin = akar.querySelector<HTMLButtonElement>(".salin");
  salin?.addEventListener("click", async () => {
    const teks = salin.dataset.teks ?? (salin.dataset.teks = salin.textContent ?? "");
    try { await navigator.clipboard.writeText(salin.dataset.salin!); salin.textContent = "Sudah disalin"; } catch { salin.textContent = salin.dataset.salin!; }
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
    if (!siapkanMesin()) { akar.classList.add("tanpa-3d"); ScrollTrigger.refresh(); return; }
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
        // Balon mengikuti kepala Setip, tetapi tidak keluar layar.
        const l = balon3d.offsetWidth / 2 + 12;
        balon3d.style.left = `${jepit(x, l, innerWidth - l).toFixed(1)}px`; balon3d.style.top = `${Math.max(balon3d.offsetHeight + 54, y - 14).toFixed(1)}px`;
      }, (i) => -1 + (2 * ((kartu[i]?.offsetHeight ?? 300) + 112)) / innerHeight), // di HP, bangunan berdiri tepat di atas kartunya
    };
    for (const s of panggung) { if (mati) return; s.adegan = buat[s.kanvas.dataset.adegan!](); await new Promise((r) => setTimeout(r, 30)); }
    akar.classList.add("siap-3d");
  })();

  const detak = (t: number, ms: number) => {
    const dt = Math.min(0.1, ms / 1000);
    temani(t, dt); teks();
    if (akar.dataset.bagian === "perjalanan" || lamaJ < 0) gambarJalur(dt);
    if (lukis) for (const s of panggung) {
      const a = s.adegan;
      if (s.tampak && a) lukis(s.kanvas, a, () => a.gambar(p[s.id], tenang ? 0 : t, dt, tenang ? 0 : Math.floor(t * 5)));
    }
  };
  gsap.ticker.add(detak);

  let lebarLama = 0, tunggu = 0;
  const ukur = () => { if (innerWidth === lebarLama && innerWidth < 900) return; lebarLama = innerWidth; ukurJalur(); arang.ulang(); if (ScrollTrigger.isInViewport(cArang)) gosok(true); };
  document.fonts.ready.then(() => { if (mati) return; lebarLama = innerWidth; ukurJalur(); arang.ulang(); pembuka(tenang || window.scrollY > 200); });
  window.addEventListener("resize", () => { clearTimeout(tunggu); tunggu = window.setTimeout(ukur, 180); }, dengar);

  return () => { mati = true; henti.abort(); intip.disconnect(); gsap.ticker.remove(detak); };
}
