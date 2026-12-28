import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { celetuk, perjalanan, proyek } from "@/data/isi";
import { buatHapusan } from "./hapus";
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

  /* ---------- Sampul: Setip menghapus coretan ---------- */
  const sampul = $("#sampul"), isi = $(".sampul-isi"), besar = $(".setip-besar"), balonBesar = $(".setip-besar .balon");
  const kSampul = buatHapusan($<HTMLCanvasElement>(".coretan"), "sampul");
  const zigzag = (k: ReturnType<typeof buatHapusan>, x0: number, y0: number, l: number, t: number, r: number, baris: number) => (u: number) => {
    const b = Math.min(baris - 1, Math.floor(u * baris)), f = u * baris - b;
    const x = x0 + (b % 2 ? 1 - f : f) * l, y = y0 + ((b + f * 0.6 + 0.2) / baris) * t;
    k.sapu(x, y, r);
    return [x, y];
  };
  const bukaSampul = (langsung: boolean) => {
    kSampul.ulang();
    const s = sampul.getBoundingClientRect(), a = isi.getBoundingClientRect();
    const r = 78, sapu = zigzag(kSampul, a.left - s.left, a.top - s.top - 20, a.width, a.height + 40, r, Math.ceil(a.height / 88));
    const N = 320;
    if (langsung) { for (let i = 0; i <= N; i++) sapu(i / N); balonBesar.textContent = celetuk.sampul; return; }
    const o = { u: 0 }; let ke = 0;
    const rumah = besar.getBoundingClientRect();
    gsap.timeline({ delay: 0.15 }).to(o, {
      u: 1, duration: 1.6, ease: "sine.inOut",
      onUpdate() {
        let q = [0, 0]; const tuju = Math.round(o.u * N);
        while (ke <= tuju) q = sapu(ke++ / N);
        if (q[0]) gsap.set(besar, { x: s.left + q[0] - rumah.left - 30, y: s.top + q[1] - rumah.top - rumah.height * 0.55, rotation: Math.sin(o.u * 60) * 9 });
      },
    }).to(besar, { x: 0, y: 0, rotation: 0, duration: 0.55, ease: "back.out(1.3)" })
      .add(() => { balonBesar.textContent = celetuk.sampul; });
  };
  sampul.addEventListener("pointermove", (e) => {
    const s = sampul.getBoundingClientRect(); kSampul.sapu(e.clientX - s.left, e.clientY - s.top, 34);
  }, dengar);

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

  /* ---------- Setip yang menemani di pojok ---------- */
  const teman = $(".teman"), balon = $(".teman .balon"), jarum = $(".jarum"), tautan = $$<HTMLAnchorElement>(".penggaris a"), seksi = $$("main > section");
  let scrollLama = window.scrollY, diam = 0, ucap = "", berubah = 0, kini = -1;
  const bicara = (s: string, t: number) => { if (s !== ucap) { ucap = s; berubah = t; if (s) balon.textContent = s; } balon.classList.toggle("tampak", !!s && t - berubah < 5.5); };
  const temani = (t: number, dt: number) => {
    const y = window.scrollY, laju = Math.abs(y - scrollLama) / Math.max(dt, 0.004); scrollLama = y;
    diam = laju > 25 ? 0 : diam + dt;
    teman.classList.toggle("jalan", diam < 0.18); teman.classList.toggle("tidur", diam > 9);
    const total = document.documentElement.scrollHeight - innerHeight, u = jepit(y / total);
    akar.style.setProperty("--aus", u.toFixed(3));
    let i = 0; seksi.forEach((s, j) => { if (s.offsetTop <= y + innerHeight * 0.5) i = j; });
    const s = seksi[i], dalam = jepit((y + innerHeight * 0.5 - s.offsetTop) / s.offsetHeight);
    jarum.style.top = `${(((i + dalam) / seksi.length) * 100).toFixed(2)}%`;
    if (i !== kini) { kini = i; tautan.forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); akar.dataset.bagian = s.id; }
    if (diam > 9) { balon.textContent = ucap = "Zzz"; balon.classList.add("tampak"); berubah = t; return; }
    bicara(s.id === "tentang" ? celetuk.tentang[p.tentang > 0.62 ? 1 : 0] : s.id === "proses" ? celetuk.langkah[Math.min(3, Math.floor(p.proses * 4))]
      : s.id === "perjalanan" ? celetuk.perjalanan : s.id === "keahlian" ? celetuk.keahlian : "", t);
  };

  /* ---------- Teks yang bergantian ---------- */
  const langkah = $$(".langkah > div"), kelompok = $$(".kelompok > div"), kartu = $$(".kartu"), balon3d = $(".balon-3d"), tombol = $$<HTMLButtonElement>(".tombol button");
  const pilih = (el: HTMLElement[], i: number) => el.forEach((e, j) => { const a = i === j; if (e.classList.contains("tampak") !== a) { e.classList.toggle("tampak", a); e.inert = !a; } });
  const teks = () => {
    pilih(langkah, Math.min(3, Math.floor(p.proses * 4)));
    pilih(kelompok, Math.min(kelompok.length - 1, Math.floor(p.keahlian * kelompok.length)));
    $(".tentang-judul").classList.toggle("pudar", p.tentang > 0.5 && innerWidth < 900);
    const x = p.proyek * (kartu.length - 1), i = Math.round(x), dekat = Math.abs(x - i) < 0.33;
    pilih(kartu, dekat ? i : -1);
    balon3d.classList.toggle("tampak", dekat); if (dekat) balon3d.textContent = i ? proyek[i - 1].celetuk : "Yuk, saya antar.";
    tombol[0].disabled = i === 0; tombol[1].disabled = i === kartu.length - 1;
  };
  const kunjungi = (i: number) => {
    const s = $("#proyek"); window.scrollTo({ top: s.offsetTop + (jepit(i, 0, kartu.length - 1) / (kartu.length - 1)) * (s.offsetHeight - innerHeight), behavior: tenang ? "auto" : "smooth" });
  };
  tombol.forEach((b) => b.addEventListener("click", () => kunjungi(Math.round(p.proyek * (kartu.length - 1)) + Number(b.dataset.geser)), { signal: henti.signal }));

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
      }),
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
  const ukur = () => { if (innerWidth === lebarLama && innerWidth < 900) return; lebarLama = innerWidth; ukurJalur(); arang.ulang(); if (ScrollTrigger.isInViewport(cArang)) gosok(true); bukaSampul(true); };
  document.fonts.ready.then(() => { if (mati) return; lebarLama = innerWidth; ukurJalur(); arang.ulang(); bukaSampul(tenang || window.scrollY > 200); });
  window.addEventListener("resize", () => { clearTimeout(tunggu); tunggu = window.setTimeout(ukur, 180); }, dengar);

  return () => { mati = true; henti.abort(); intip.disconnect(); gsap.ticker.remove(detak); };
}
