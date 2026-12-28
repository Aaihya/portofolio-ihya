import { wajahSvg, type Emosi, type Gaya } from "./emosi";

/* Menggerakkan Setip 2D. Dipanggil tiap frame, jadi geraknya menyambung dan tidak pernah mulai ulang. */
export type Gerak = {
  fase: number;    // langkah kaki, bertambah sesuai jarak yang ditempuh
  jalan: number;   // 0 = diam, 1 = berjalan
  lambai: number;  // 0 = tangan turun, 1 = melambai
  lirik: [number, number]; // arah mata, -1 sampai 1
  t: number;
  gaya?: Gaya | null; // gerak badan dari emosi
};

export function rangka(svg: SVGElement) {
  const g = (n: string) => svg.querySelector<SVGGElement>(`[data-g="${n}"]`)!;
  const [ka, kb, ta, tb, badan, pupil, utuh] = ["kaki-a", "kaki-b", "tangan-a", "tangan-b", "badan", "pupil", "utuh"].map(g);
  const f = (n: number) => n.toFixed(2);
  const lama = new Map<SVGGElement, string>();
  const pasang = (e: SVGGElement, s: string) => { if (lama.get(e) !== s) { lama.set(e, s); e.setAttribute("transform", s); } }; // yang tidak berubah tidak disentuh
  return ({ fase, jalan, lambai, lirik, t, gaya: q }: Gerak) => {
    const a = Math.sin(fase), angkat = (s: number) => Math.max(0, Math.cos(fase) * s) * 9 * jalan;
    pasang(ka, `translate(0 ${f(-angkat(1))}) rotate(${f(-a * 27 * jalan)} 48 150)`);
    pasang(kb, `translate(0 ${f(-angkat(-1))}) rotate(${f(a * 27 * jalan)} 82 150)`);
    const napas = Math.sin(t * 2.2) * 0.9 * (1 - jalan);
    pasang(badan, `translate(0 ${f(-Math.abs(Math.cos(fase)) * 5 * jalan + napas)}) rotate(${f(a * 2.6 * jalan)} 65 166)`);
    const kiri = q?.ta ?? 0, kanan = Math.max(lambai, q?.tb ?? 0), kibas = Math.sin(t * 9) * 17;
    pasang(ta, `rotate(${f((1 - kiri) * (a * 34 * jalan + Math.sin(t * 1.7) * 3) + kiri * (128 - kibas))} 30 126)`);
    // Tangan kanan naik lewat samping saat melambai.
    pasang(tb, `rotate(${f((1 - kanan) * (a * 34 * jalan - Math.sin(t * 1.7) * 3) + kanan * (-128 + kibas))} 103 126)`);
    pasang(pupil, `translate(${f(lirik[0] * 5)} ${f(lirik[1] * 6)})`);
    pasang(utuh, q ? `translate(${f(q.x * 214)} ${f(-q.y * 214)}) rotate(${f(q.putar)} 65 206) translate(65 206) scale(${q.sx.toFixed(3)} ${q.sy.toFixed(3)}) translate(-65 -206)` : "");
  };
}

/** Mengganti wajah Setip 2D. null = wajah biasa. */
export function pasangWajah(svg: SVGElement, n: Emosi | null) {
  svg.querySelector('[data-g="ekspresi"]')!.innerHTML = n ? wajahSvg(n) : "";
  svg.classList.toggle("beremosi", !!n);
}
