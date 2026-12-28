/* Menggerakkan Setip 2D. Dipanggil tiap frame, jadi geraknya menyambung dan tidak pernah mulai ulang. */
export type Gerak = {
  fase: number;    // langkah kaki, bertambah sesuai jarak yang ditempuh
  jalan: number;   // 0 = diam, 1 = berjalan
  lambai: number;  // 0 = tangan turun, 1 = melambai
  lirik: [number, number]; // arah mata, -1 sampai 1
  t: number;
};

export function rangka(svg: SVGElement) {
  const g = (n: string) => svg.querySelector<SVGGElement>(`[data-g="${n}"]`)!;
  const [ka, kb, ta, tb, badan, pupil] = ["kaki-a", "kaki-b", "tangan-a", "tangan-b", "badan", "pupil"].map(g);
  const f = (n: number) => n.toFixed(2);
  return ({ fase, jalan, lambai, lirik, t }: Gerak) => {
    const a = Math.sin(fase), angkat = (s: number) => Math.max(0, Math.cos(fase) * s) * 9 * jalan;
    ka.setAttribute("transform", `translate(0 ${f(-angkat(1))}) rotate(${f(-a * 27 * jalan)} 48 150)`);
    kb.setAttribute("transform", `translate(0 ${f(-angkat(-1))}) rotate(${f(a * 27 * jalan)} 82 150)`);
    const napas = Math.sin(t * 2.2) * 0.9 * (1 - jalan);
    badan.setAttribute("transform", `translate(0 ${f(-Math.abs(Math.cos(fase)) * 5 * jalan + napas)}) rotate(${f(a * 2.6 * jalan)} 65 166)`);
    ta.setAttribute("transform", `rotate(${f(a * 34 * jalan + Math.sin(t * 1.7) * 3)} 30 126)`);
    // Tangan kanan naik lewat samping saat melambai.
    tb.setAttribute("transform", `rotate(${f((1 - lambai) * (a * 34 * jalan - Math.sin(t * 1.7) * 3) + lambai * (-128 + Math.sin(t * 9) * 17))} 103 126)`);
    pupil.setAttribute("transform", `translate(${f(lirik[0] * 5)} ${f(lirik[1] * 6)})`);
  };
}
