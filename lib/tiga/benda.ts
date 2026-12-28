import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { NamaBenda } from "@/data/isi";
import { wajahKanvas, type Emosi, type Gaya } from "@/lib/emosi";
import { teknologi, type KunciTeknologi } from "@/lib/teknologi";
import { Sketsa, TINTA, acak, bola, gumpal, kerucut, kotak, prisma, tabung, type HasilSketsa } from "./sketsa";

const W = {
  merah: "#e2574c", oranye: "#f59a3c", kuning: "#ffd04a", hijau: "#5cbf7a", daun: "#7fcf6f", tua: "#2f9e6e",
  biru: "#5b9bea", langit: "#a9d8f2", ungu: "#9a86e0", pink: "#f59ab0", kayu: "#c88f5c", batu: "#c9cdda", putih: "#ffffff", gelap: "#3a4166",
};

export function pohon(s: Sketsa, warna = W.daun) {
  s.tambah(tabung(0.12, 0.17, 1.1, 7), W.kayu, { p: [0, 0.55, 0] });
  s.tambah(gumpal(0.85), warna, { p: [0, 1.75, 0], s: [1, 1.08, 1], tepi: 80 });
  s.tambah(gumpal(0.5), warna, { p: [0.6, 1.4, 0.15], tepi: 80 });
}
export function cemara(s: Sketsa) {
  s.tambah(tabung(0.1, 0.14, 0.5, 7), W.kayu, { p: [0, 0.25, 0] });
  [0, 1, 2].forEach((i) => s.tambah(kerucut(0.85 - i * 0.2, 0.95, 9), W.tua, { p: [0, 0.85 + i * 0.55, 0] }));
}
export const semak = (s: Sketsa) => { s.tambah(gumpal(0.42), W.hijau, { p: [0, 0.28, 0], tepi: 80 }); s.tambah(gumpal(0.3), W.daun, { p: [0.42, 0.2, 0.1], tepi: 80 }); };
export const batu = (s: Sketsa) => { s.tambah(gumpal(0.4), W.batu, { p: [0, 0.18, 0], s: [1.2, 0.7, 1], tepi: 20 }); };

function robot(s: Sketsa) {
  s.tambah(new RoundedBoxGeometry(1.1, 0.95, 0.8, 3, 0.16), W.tua, { p: [0, 1.05, 0] });
  s.tambah(new RoundedBoxGeometry(1.35, 0.95, 0.95, 3, 0.26), W.putih, { p: [0, 2.05, 0] });
  s.tambah(new RoundedBoxGeometry(1.05, 0.56, 0.1, 2, 0.05), W.gelap, { p: [0, 2.05, 0.46] });
  [-0.24, 0.24].forEach((x) => s.tambah(bola(0.11, 10), "#8df0dc", { p: [x, 2.07, 0.52], s: [1, 1.25, 0.4], tepi: 90 }));
  s.tambah(kotak(0.55, 0.36, 0.06), W.kuning, { p: [0, 1.08, 0.42] });
  s.tambah(tabung(0.035, 0.035, 0.4, 6), W.gelap, { p: [0, 2.7, 0] }); s.tambah(bola(0.12, 10), W.merah, { p: [0, 2.95, 0], tepi: 90 });
  [-0.28, 0.28].forEach((x) => { s.tambah(tabung(0.1, 0.1, 0.5, 8), W.gelap, { p: [x, 0.4, 0] }); s.tambah(kotak(0.32, 0.18, 0.5), W.kuning, { p: [x, 0.1, 0.08] }); });
  s.tambah(tabung(0.09, 0.09, 0.8, 8), W.tua, { p: [-0.75, 0.95, 0], r: [0, 0, -0.35] }); s.tambah(bola(0.15, 10), W.kuning, { p: [-0.9, 0.55, 0], tepi: 90 });
  s.tambah(tabung(0.09, 0.09, 0.85, 8), W.tua, { p: [0.82, 1.6, 0], r: [0, 0, -0.55] }); s.tambah(bola(0.15, 10), W.kuning, { p: [1.05, 2.02, 0], tepi: 90 });
}
const peti = (s: Sketsa, w: string, x: number, y: number, z: number) => {
  s.tambah(kotak(1.5, 0.62, 0.66), w, { p: [x, y, z] });
  for (let i = -2; i <= 2; i++) s.tambah(kotak(0.05, 0.5, 0.03), w, { p: [x + i * 0.28, y, z + 0.34] });
};

const isiBenda: Record<NamaBenda, (s: Sketsa) => void> = {
  pasar(s) {
    [[-1.5, W.merah, 0.25], [1.35, W.biru, -0.2]].forEach(([x, w, r], k) => {
      s.di(x as number, 0, k * 0.3, r as number);
      s.tambah(kotak(2.1, 0.85, 1), W.kayu, { p: [0, 0.43, 0.2] });
      s.tambah(kotak(2.3, 0.1, 1.2), W.putih, { p: [0, 0.9, 0.2] });
      [[-1, -0.6, 2.5], [1, -0.6, 2.5], [-1, 0.75, 2.06], [1, 0.75, 2.06]].forEach(([a, b, h]) => s.tambah(tabung(0.045, 0.045, h, 6), W.kayu, { p: [a, h / 2, b] }));
      for (let i = 0; i < 6; i++) s.tambah(kotak(0.4, 0.07, 1.75), i % 2 ? W.putih : (w as string), { p: [-1 + i * 0.4, 2.35, 0.15], r: [0.32, 0, 0] });
      for (let i = 0; i < 8; i++) s.tambah(bola(0.15, 9), [W.oranye, W.hijau, W.merah][(i + k) % 3], { p: [-0.75 + (i % 4) * 0.5, 1.08, i < 4 ? 0 : 0.42], tepi: 90 });
    });
    s.di();
  },
  kelas(s) {
    [-1.75, 1.75].forEach((x) => s.tambah(tabung(0.06, 0.06, 2.9, 7), W.kayu, { p: [x, 1.45, -0.9] }));
    s.tambah(kotak(3.9, 2, 0.12), W.tua, { p: [0, 1.95, -0.85] }); s.tambah(kotak(4.1, 0.12, 0.2), W.kayu, { p: [0, 2.98, -0.85] }); s.tambah(kotak(4.1, 0.12, 0.26), W.kayu, { p: [0, 0.92, -0.8] });
    s.tambah(kotak(1.2, 0.05, 0.03), W.putih, { p: [-0.9, 2.45, -0.77] }); s.tambah(kotak(0.8, 0.05, 0.03), W.putih, { p: [-1.1, 2.15, -0.77] });
    s.tambah(prisma([[0, 0], [1, 0], [0, 0.9]], 0.03), W.kuning, { p: [0.4, 1.45, -0.77] });
    [-1.05, 1.05].forEach((x, k) => {
      s.di(x, 0, 0.75, k ? -0.12 : 0.1);
      s.tambah(kotak(1.35, 0.1, 0.75), W.kayu, { p: [0, 0.82, 0] });
      [[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]].forEach(([a, b]) => s.tambah(kotak(0.08, 0.8, 0.08), W.gelap, { p: [a, 0.4, b] }));
      s.tambah(kotak(0.5, 0.1, 0.36), [W.merah, W.biru][k], { p: [-0.25, 0.92, 0], r: [0, 0.3, 0] }); s.tambah(kotak(0.44, 0.08, 0.32), W.kuning, { p: [-0.23, 1.01, 0], r: [0, 0, 0] });
      s.tambah(tabung(0.11, 0.09, 0.26, 9), W.pink, { p: [0.42, 1, 0] }); s.tambah(tabung(0.02, 0.02, 0.4, 5), W.kuning, { p: [0.42, 1.2, 0], r: [0.1, 0, 0.2] });
    });
    s.di();
  },
  pabrik(s) {
    s.tambah(kotak(3.2, 1.5, 2), W.ungu, { p: [-0.6, 0.75, -0.6] });
    [0, 1, 2].forEach((i) => s.tambah(prisma([[0, 0], [1.06, 0], [0, 0.75]], 2), W.gelap, { p: [-2.2 + i * 1.06, 1.5, -0.6] }));
    [0, 1, 2].forEach((i) => s.tambah(kotak(0.6, 0.55, 0.05), W.kuning, { p: [-1.75 + i * 0.95, 0.85, 0.42] }));
    [-1.7, -0.85].forEach((x, i) => { s.tambah(tabung(0.2, 0.3, 2.6 + i * 0.5, 12), W.batu, { p: [x, 2 + i * 0.25, -1.3] }); s.tambah(tabung(0.24, 0.25, 0.3, 12), W.merah, { p: [x, 3 + i * 0.45, -1.3] }); });
    s.di(2, 0, 0.7, -0.35, 0.95); robot(s); s.di();
  },
  arsip(s) {
    s.di(-1.1, 0, -0.5, 0.2);
    s.tambah(kotak(2.7, 3.2, 0.1), W.kayu, { p: [0, 1.6, -0.36] }); [-1.35, 1.35].forEach((x) => s.tambah(kotak(0.1, 3.3, 0.8), W.kayu, { p: [x, 1.65, 0] }));
    [0.08, 1.12, 2.16, 3.26].forEach((y) => s.tambah(kotak(2.7, 0.1, 0.8), W.kayu, { p: [0, y, 0] }));
    [0, 1, 2].forEach((b) => { let x = -1.22; let i = 0; while (x < 1.1) { const l = 0.15 + acak() * 0.13, t = 0.6 + acak() * 0.3; s.tambah(kotak(l, t, 0.55), [W.merah, W.biru, W.kuning, W.hijau, W.pink][(i++ + b) % 5], { p: [x + l / 2, 0.13 + b * 1.04 + t / 2, 0.02] }); x += l + 0.02; } });
    s.di(1.6, 0, 0.7, -0.35, 0.95); robot(s);
    s.di(0.1, 0, 1.3, 0.4); [W.biru, W.kuning, W.merah].forEach((w, i) => s.tambah(kotak(0.9 - i * 0.08, 0.16, 0.65), w, { p: [0, 0.09 + i * 0.17, 0], r: [0, i * 0.25, 0] })); s.di();
  },
  desa(s) {
    s.tambah(kotak(4.2, 0.22, 2.8), W.batu, { p: [0, 0.11, -0.2] }); s.tambah(kotak(2.6, 1.3, 1.6), W.putih, { p: [0, 0.85, -0.5] });
    s.tambah(kotak(0.6, 0.95, 0.06), W.kayu, { p: [0, 0.68, 0.33] }); [-0.85, 0.85].forEach((x) => s.tambah(kotak(0.5, 0.5, 0.06), W.langit, { p: [x, 0.95, 0.33] }));
    [-1.8, -0.6, 0.6, 1.8].forEach((x) => s.tambah(tabung(0.07, 0.07, 1.4, 7), W.kayu, { p: [x, 0.9, 0.95] }));
    s.tambah(new THREE.CylinderGeometry(1.15, 3.05, 0.65, 4, 1).rotateY(Math.PI / 4), W.oranye, { p: [0, 1.85, -0.2], s: [1.06, 1, 0.76] });
    s.tambah(new THREE.CylinderGeometry(0.35, 1.2, 1, 4, 1).rotateY(Math.PI / 4), W.merah, { p: [0, 2.6, -0.2], s: [1.25, 1, 0.76] });
    s.tambah(tabung(0.04, 0.04, 3.2, 6), W.gelap, { p: [-2.5, 1.6, 0.9] }); s.tambah(kotak(0.9, 0.28, 0.03), W.merah, { p: [-2.03, 3.02, 0.9] }); s.tambah(kotak(0.9, 0.28, 0.03), W.putih, { p: [-2.03, 2.74, 0.9] });
  },
  pelabuhan(s) {
    s.tambah(kotak(5, 0.12, 3), W.langit, { p: [0.2, 0.06, 0.1] });
    s.tambah(prisma([[-2, 0], [1.8, 0], [2.4, 0.75], [-2.3, 0.75]], 1.35), W.merah, { p: [0.3, 0.12, 0.5] }); s.tambah(kotak(4.5, 0.08, 1.4), W.kayu, { p: [0.33, 0.9, 0.5] });
    s.tambah(kotak(0.85, 1.3, 1), W.putih, { p: [-1.4, 1.55, 0.5] }); s.tambah(kotak(0.6, 0.3, 0.05), W.langit, { p: [-1.4, 1.85, 1.02] }); s.tambah(tabung(0.17, 0.17, 0.6, 9), W.kuning, { p: [-1.4, 2.45, 0.3] });
    peti(s, W.biru, 0, 1.26, 0.5); peti(s, W.kuning, 1.55, 1.26, 0.5); peti(s, W.hijau, 0.75, 1.9, 0.5);
    [-0.6, 0.6].forEach((x) => s.tambah(kotak(0.13, 3.9, 0.13), W.oranye, { p: [x, 1.95, -1.1] }));
    s.tambah(kotak(1.35, 0.13, 0.13), W.oranye, { p: [0, 2, -1.1] }); s.tambah(kotak(0.18, 0.18, 3.6), W.oranye, { p: [0.1, 3.95, 0.2] }); s.tambah(kotak(1.4, 0.18, 0.18), W.oranye, { p: [0, 3.95, -1.1] });
    s.tambah(tabung(0.02, 0.02, 0.85, 5), W.gelap, { p: [0.1, 3.45, 0.9] }); peti(s, W.pink, 0.1, 2.75, 0.9);
  },
  kota(s) {
    const gedung = (x: number, z: number, l: number, t: number, w: string, k: number) => {
      s.tambah(kotak(l, t, l), w, { p: [x, t / 2, z] }); s.tambah(kotak(l + 0.12, 0.12, l + 0.12), W.gelap, { p: [x, t, z] });
      for (let i = 0; i < k; i++) for (let j = 0; j < Math.floor(t / 0.55) - 1; j++)
        s.tambah(kotak(0.2, 0.26, 0.04), acak() > 0.25 ? W.kuning : W.langit, { p: [x + (i - (k - 1) / 2) * 0.38, 0.55 + j * 0.52, z + l / 2 + 0.01] });
    };
    gedung(-1.6, -0.5, 1.3, 2.4, W.biru, 3); gedung(0, -0.9, 1.4, 3.8, W.ungu, 3); gedung(1.55, -0.3, 1.2, 2.9, W.pink, 3); gedung(-0.5, 0.9, 0.95, 1.4, W.oranye, 2);
    s.tambah(tabung(0.03, 0.03, 0.9, 5), W.gelap, { p: [0, 4.3, -0.9] }); s.tambah(bola(0.09, 8), W.merah, { p: [0, 4.78, -0.9], tepi: 90 });
    s.di(0.75, 0, 1.2, 0, 0.55); pohon(s); s.di(2.2, 0, 1, 0, 0.5); pohon(s, W.hijau); s.di();
  },
  themis(s) {
    const P = "#8fcfbc", Q = "#b5e0d2", E = W.kuning; // perunggu tua dan emas
    s.tambah(kotak(3.5, 0.28, 2.9), W.batu, { p: [0, 0.14, 0] }); s.tambah(kotak(2.8, 0.28, 2.3), W.batu, { p: [0, 0.42, 0] });
    s.tambah(kotak(1.75, 1, 1.5), W.putih, { p: [0, 1.06, 0] }); s.tambah(kotak(1.98, 0.16, 1.72), W.batu, { p: [0, 1.64, 0] });
    s.tambah(kotak(1.05, 0.42, 0.05), E, { p: [0, 1.08, 0.77] });
    s.di(0, 1.72, 0);
    const profil = [[0.76, 0], [0.7, 0.12], [0.6, 0.7], [0.48, 1.25], [0.35, 1.62], [0.43, 1.95], [0.42, 2.18], [0.16, 2.36], [0.001, 2.38]].map(([r, y]) => new THREE.Vector2(r, y));
    s.tambah(new THREE.LatheGeometry(profil, 18), P, { s: [1, 1, 0.82], tepi: 50 });
    for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.31; s.batang([Math.sin(a) * 0.72, 0.05, Math.cos(a) * 0.6], [Math.sin(a) * 0.4, 1.5, Math.cos(a) * 0.33], 0.045, Q, 5); }
    s.tambah(new THREE.TorusGeometry(0.37, 0.05, 6, 18), E, { p: [0, 1.6, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.84, 1], tepi: 90 });
    s.batang([-0.36, 2.2, 0.16], [0.3, 1.62, 0.33], 0.07, Q, 6); // selempang
    s.batang([0, 2.3, 0], [0, 2.58, 0], 0.1, Q);
    s.tambah(bola(0.29, 14), P, { p: [0, 2.84, -0.07], s: [1.05, 1.05, 1], tepi: 90 }); s.tambah(bola(0.16, 10), P, { p: [0, 3.06, -0.27], tepi: 90 });
    s.tambah(bola(0.25, 14), Q, { p: [0, 2.79, 0.05], s: [0.95, 1.15, 0.95], tepi: 90 });
    s.tambah(tabung(0.272, 0.272, 0.12, 16), W.merah, { p: [0, 2.85, 0.03], tepi: 60 }); // penutup mata
    s.batang([0.2, 2.84, -0.2], [0.42, 2.5, -0.34], 0.035, W.merah, 5);
    s.tambah(new THREE.TorusGeometry(0.27, 0.03, 5, 16), E, { p: [0, 3, 0], r: [Math.PI / 2 - 0.2, 0, 0], tepi: 90 });
    // Lengan yang mengangkat timbangan.
    s.batang([-0.38, 2.12, 0.05], [-0.92, 2.42, 0.4], 0.105, Q); s.batang([-0.92, 2.42, 0.4], [-1.3, 3.08, 0.62], 0.085, Q); s.tambah(bola(0.12, 9), Q, { p: [-1.32, 3.14, 0.63], tepi: 90 });
    s.batang([-1.32, 3.3, 0.63], [-1.32, 2.9, 0.63], 0.035, E, 6); s.batang([-2.12, 2.92, 0.63], [-0.52, 2.92, 0.63], 0.045, E, 6); s.tambah(bola(0.08, 8), E, { p: [-1.32, 2.92, 0.63], tepi: 90 });
    for (const x of [-2.08, -0.56]) {
      s.batang([x, 2.9, 0.63], [x - 0.3, 2.14, 0.63], 0.016, W.gelap, 4); s.batang([x, 2.9, 0.63], [x + 0.3, 2.14, 0.63], 0.016, W.gelap, 4);
      s.tambah(tabung(0.36, 0.2, 0.13, 14), E, { p: [x, 2.08, 0.63] });
    }
    // Lengan yang memegang pedang.
    s.batang([0.38, 2.12, 0.05], [0.78, 1.66, 0.18], 0.105, Q); s.batang([0.78, 1.66, 0.18], [0.84, 1.24, 0.5], 0.085, Q); s.tambah(bola(0.12, 9), Q, { p: [0.84, 1.2, 0.54], tepi: 90 });
    s.batang([0.84, 1.42, 0.54], [0.84, 1.06, 0.54], 0.045, W.gelap, 6); s.tambah(kotak(0.46, 0.08, 0.1), E, { p: [0.84, 1.04, 0.54] }); s.tambah(bola(0.07, 8), E, { p: [0.84, 1.46, 0.54], tepi: 90 });
    s.tambah(prisma([[-0.07, 1], [0.07, 1], [0.06, 0.12], [0, 0], [-0.06, 0.12]], 0.04), W.putih, { p: [0.84, 0.02, 0.54] });
    s.di(-1.15, 0.56, 0.95, 0.3); [W.biru, W.merah, E].forEach((w, i) => s.tambah(kotak(0.72 - i * 0.07, 0.15, 0.5), w, { p: [0, 0.08 + i * 0.16, 0], r: [0, i * 0.3, 0] }));
    s.di(1.2, 0.28, 1.25, -0.4); s.tambah(tabung(0.24, 0.26, 0.1, 12), W.kayu, { p: [0, 0.05, 0] }); s.tambah(tabung(0.13, 0.13, 0.38, 10), W.kayu, { p: [0, 0.24, 0], r: [Math.PI / 2, 0, 0] }); s.batang([0.08, 0.24, 0], [0.75, 0.3, 0], 0.035, W.kayu, 6);
    s.di();
  },
  brankas(s) {
    // Brankas terbuka, perisai, dan tumpukan koin.
    s.di(-0.7, 0, -0.5, 0.12);
    s.tambah(kotak(2.7, 2.7, 0.14), W.gelap, { p: [0, 1.6, -0.9] }); s.tambah(kotak(0.16, 2.7, 1.8), W.biru, { p: [-1.35, 1.6, 0] }); s.tambah(kotak(0.16, 2.7, 1.8), W.biru, { p: [1.35, 1.6, 0] });
    s.tambah(kotak(2.86, 0.16, 1.8), W.biru, { p: [0, 2.95, 0] }); s.tambah(kotak(2.86, 0.16, 1.8), W.biru, { p: [0, 0.25, 0] }); s.tambah(kotak(2.54, 0.09, 1.6), W.batu, { p: [0, 1.55, -0.05] });
    [-0.95, 0.95].forEach((x) => s.tambah(kotak(0.4, 0.2, 0.5), W.gelap, { p: [x, 0.1, 0.4] }));
    [[-0.75, 5], [-0.15, 3], [0.5, 6]].forEach(([x, n]) => { for (let i = 0; i < n; i++) s.tambah(tabung(0.24, 0.24, 0.09, 12), W.kuning, { p: [x, 0.38 + i * 0.1, 0.35] }); });
    [W.hijau, W.daun].forEach((w, i) => s.tambah(kotak(0.95, 0.16, 0.5), w, { p: [-0.4 + i * 0.12, 1.68 + i * 0.17, 0.15], r: [0, i * 0.2, 0] })); s.tambah(kotak(0.42, 0.55, 0.34), W.oranye, { p: [0.75, 1.88, 0.1] });
    s.di(-2.13, 0, 0.45, -0.55); // pintu
    s.tambah(kotak(2.5, 2.6, 0.24), W.biru, { p: [-1.1, 1.6, 0] }); s.tambah(kotak(2.1, 2.2, 0.08), W.langit, { p: [-1.1, 1.6, 0.15] });
    s.tambah(new THREE.TorusGeometry(0.46, 0.07, 7, 18), W.kuning, { p: [-1.1, 1.65, 0.3], tepi: 90 }); s.tambah(tabung(0.13, 0.13, 0.3, 10), W.gelap, { p: [-1.1, 1.65, 0.26], r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; s.batang([-1.1, 1.65, 0.32], [-1.1 + Math.cos(a) * 0.62, 1.65 + Math.sin(a) * 0.62, 0.32], 0.045, W.gelap, 6); }
    s.di(1.55, 0, 0.75, -0.25); // perisai
    const perisai = (k: number): [number, number][] => [[0, 1.05], [0.42, 0.88], [0.8, 0.84], [0.78, 0.1], [0.5, -0.55], [0, -0.98], [-0.5, -0.55], [-0.78, 0.1], [-0.8, 0.84], [-0.42, 0.88]].map(([a, b]) => [a * k, b * k]);
    s.tambah(prisma(perisai(1.12), 0.24), W.putih, { p: [0, 1.12, 0] }); s.tambah(prisma(perisai(0.9), 0.1), W.tua, { p: [0, 1.12, 0.15] });
    s.tambah(prisma([[-0.42, 0.02], [-0.26, 0.18], [-0.08, 0], [0.32, 0.42], [0.48, 0.26], [-0.08, -0.32]], 0.08), W.putih, { p: [0, 1.12, 0.24] });
    s.di();
  },
  laporan(s) {
    // Papan jepit raksasa berisi laporan, dengan gudang kecil di belakangnya.
    s.di(-1.2, 0, -1, 0.1);
    s.tambah(kotak(2.9, 1.9, 1.7), W.batu, { p: [0, 0.95, 0] }); s.tambah(prisma([[-1.6, 0], [1.6, 0], [0, 0.85]], 1.9), W.merah, { p: [0, 1.9, 0] });
    s.tambah(kotak(1.25, 1.3, 0.06), W.gelap, { p: [-0.55, 0.65, 0.87] }); [0.35, 0.65, 0.95].forEach((y) => s.tambah(kotak(1.15, 0.05, 0.05), W.batu, { p: [-0.55, y, 0.91] })); s.tambah(kotak(0.6, 0.45, 0.06), W.kuning, { p: [0.85, 1.2, 0.87] });
    s.di(1, 0, 0.35, -0.18);
    s.tambah(kotak(2.3, 3.1, 0.14), W.kayu, { p: [0, 1.7, 0], r: [-0.12, 0, 0] }); s.tambah(kotak(2, 2.6, 0.05), W.putih, { p: [0, 1.6, 0.11], r: [-0.12, 0, 0] });
    s.tambah(kotak(0.95, 0.3, 0.2), W.gelap, { p: [0, 3.1, -0.08], r: [-0.12, 0, 0] }); s.batang([0, 1.9, -0.1], [0, 0, -1.1], 0.06, W.kayu, 6);
    [2.45, 2.05, 1.65].forEach((y, i) => { const z = 0.16 - (y - 1.6) * 0.12; s.tambah(kotak(0.24, 0.24, 0.04), i < 2 ? W.hijau : W.oranye, { p: [-0.7, y, z] }); s.tambah(kotak(1.05 - i * 0.18, 0.08, 0.03), W.gelap, { p: [0.12 - i * 0.09, y, z] }); });
    [0.34, 0.62, 0.48, 0.82].forEach((h, i) => s.tambah(kotak(0.28, h, 0.05), [W.biru, W.pink, W.kuning, W.tua][i], { p: [-0.62 + i * 0.41, 0.5 + h / 2, 0.24 - h * 0.05] }));
    s.di(-1.9, 0, 0.85, 0.25); s.tambah(kotak(0.85, 0.7, 0.75), W.kayu, { p: [0, 0.35, 0] }); s.tambah(kotak(0.18, 0.72, 0.77), W.kuning, { p: [0, 0.35, 0] }); s.di(-1.02, 0, 1.05, -0.2); s.tambah(kotak(0.62, 0.5, 0.6), W.oranye, { p: [0, 0.25, 0] });
    s.di();
  },
  papan(s) {
    [-0.9, 0.9].forEach((x) => s.tambah(kotak(0.12, 3.2, 0.12), W.kayu, { p: [x, 1.55, -0.2], r: [0.12, 0, x * -0.12] }));
    s.tambah(kotak(3.2, 2, 0.1), W.putih, { p: [0, 2.05, 0], r: [-0.1, 0, 0] }); s.tambah(kotak(1.1, 0.7, 0.04), W.biru, { p: [-0.8, 2.4, 0.05], r: [-0.1, 0, 0] });
    s.tambah(kotak(1.1, 0.12, 0.04), W.gelap, { p: [0.75, 2.6, 0.02], r: [-0.1, 0, 0] }); s.tambah(kotak(0.8, 0.12, 0.04), W.batu, { p: [0.6, 2.3, 0.05], r: [-0.1, 0, 0] }); s.tambah(kotak(2.6, 0.45, 0.04), W.pink, { p: [0, 1.6, 0.12], r: [-0.1, 0, 0] });
  },
};

export function buatBenda(n: NamaBenda): HasilSketsa {
  const s = new Sketsa();
  isiBenda[n](s);
  return s.bangun({ rakit: true, bantu: true });
}

export function buatPenunjuk(): HasilSketsa {
  const s = new Sketsa();
  s.tambah(tabung(0.1, 0.13, 3.4, 8), W.kayu, { p: [0, 1.7, 0] });
  [[W.pink, 2.95, 0.35, 0.15], [W.kuning, 2.35, -0.3, -0.2], [W.langit, 1.75, 0.3, 0.1]].forEach(([w, y, x, r], i) => {
    const a = i === 1 ? -1 : 1;
    s.tambah(prisma([[-0.95, -0.22], [0.8, -0.22], [1.15, 0], [0.8, 0.22], [-0.95, 0.22]], 0.12), w as string, { p: [x as number, y as number, 0.12], r: [0, r as number, 0.04 * a], s: [a, 1, 1] });
  });
  s.di(-1.5, 0, 0.3); semak(s); s.di(1.3, 0, -0.4); batu(s); s.di();
  return s.bangun({ rakit: true });
}

/** Warung kecil untuk bagian "dari coretan sampai jadi". */
export function buatWarung(): HasilSketsa {
  const s = new Sketsa();
  s.tambah(new THREE.CylinderGeometry(3.3, 3.05, 0.4, 9), W.daun, { p: [0, -0.2, 0], r: [0, 0.3, 0] }); s.tambah(kerucut(3, 1.2, 9), W.kayu, { p: [0, -1, 0], r: [Math.PI, 0.3, 0] });
  s.tambah(kotak(3.4, 0.16, 2.4), W.batu, { p: [0, 0.08, 0] });
  s.tambah(kotak(3, 1.9, 0.1), W.kuning, { p: [0, 1.1, -1] }); s.tambah(kotak(0.1, 1.9, 1.5), W.kuning, { p: [-1.5, 1.1, -0.3] });
  s.tambah(kotak(2.9, 0.8, 0.55), W.tua, { p: [0.05, 0.56, 0.55] }); s.tambah(kotak(3.1, 0.1, 0.8), W.kayu, { p: [0.05, 1, 0.6] });
  for (let i = 0; i < 6; i++) s.tambah(kotak(0.05, 0.66, 0.03), W.tua, { p: [-1.2 + i * 0.5, 0.55, 0.84] });
  [[-1.5, 1.1, 2.26], [1.6, 1.1, 2.26], [1.6, -1, 2.38]].forEach(([x, z, h]) => s.tambah(tabung(0.06, 0.06, h, 7), W.kayu, { p: [x, 0.12 + h / 2, z] }));
  for (let i = 0; i < 8; i++) s.tambah(kotak(0.46, 0.08, 1.5), i % 2 ? W.putih : W.merah, { p: [-1.6 + i * 0.46, 2.6, 0.85], r: [0.36, 0, 0] });
  s.tambah(kotak(3.7, 0.08, 1.5), W.merah, { p: [0, 2.68, -0.55], r: [-0.22, 0, 0] });
  s.tambah(kotak(1.9, 0.55, 0.08), W.putih, { p: [0, 3.2, 0.25] }); s.tambah(kotak(1.2, 0.08, 0.03), W.gelap, { p: [0, 3.28, 0.3] }); s.tambah(kotak(0.7, 0.08, 0.03), W.oranye, { p: [0, 3.1, 0.3] });
  [W.oranye, W.pink, W.biru, W.hijau].forEach((w, i) => { s.tambah(tabung(0.13, 0.13, 0.34, 10), w, { p: [-1.1 + i * 0.36, 1.22, 0.55] }); s.tambah(tabung(0.14, 0.14, 0.07, 10), W.merah, { p: [-1.1 + i * 0.36, 1.42, 0.55] }); });
  s.tambah(bola(0.24, 12), W.batu, { p: [0.75, 1.24, 0.55], s: [1, 0.85, 1], tepi: 90 }); s.tambah(tabung(0.04, 0.05, 0.3, 6), W.batu, { p: [1.02, 1.32, 0.55], r: [0, 0, -0.9] });
  [0.5, 1.15].forEach((y) => s.tambah(kotak(2.4, 0.06, 0.35), W.kayu, { p: [0.1, y + 0.55, -0.78] }));
  for (let i = 0; i < 9; i++) s.tambah(kotak(0.17, 0.28, 0.17), [W.merah, W.biru, W.putih, W.pink][i % 4], { p: [-0.95 + i * 0.26, 1.87, -0.75] });
  [-0.85, 0.2, 1.1].forEach((x) => { s.tambah(tabung(0.24, 0.24, 0.07, 12), W.oranye, { p: [x, 0.6, 1.55] }); [[-0.13, 0], [0.13, 0.08], [0, -0.13]].forEach(([a, b]) => s.tambah(tabung(0.025, 0.03, 0.55, 5), W.gelap, { p: [x + a, 0.29, 1.55 + b] })); });
  s.tambah(tabung(0.02, 0.02, 0.4, 5), W.gelap, { p: [0, 2.3, 0.4] }); s.tambah(kerucut(0.2, 0.18, 10), W.kuning, { p: [0, 2.08, 0.4] });
  s.di(2.3, 0, -0.9, 0, 1.25); pohon(s); s.di(-2.2, 0, 1); semak(s); s.di(2.25, 0, 1.2); batu(s); s.di();
  return s.bangun({ bantu: true });
}

/** Setip versi 3D. */
export function buatSetip() {
  const g = new THREE.Group();
  const b = new Sketsa();
  b.tambah(new RoundedBoxGeometry(1, 1.75, 0.62, 3, 0.16), "#f7a3b5", { p: [0, 1.42, 0], tepi: 90 });
  b.tambah(new RoundedBoxGeometry(1.1, 0.88, 0.72, 2, 0.05), W.tua, { p: [0, 0.94, 0], tepi: 60 });
  b.tambah(kotak(1.12, 0.17, 0.74), W.putih, { p: [0, 1.08, 0], tepi: 60 });
  const badan = b.bangun();
  // Wajahnya satu bidang gambar, jadi bisa berganti emosi. Skalanya sama dengan Setip 2D: lebar badan 71 satuan.
  const kanvas = document.createElement("canvas"), xw = kanvas.getContext("2d")!; kanvas.width = 320; kanvas.height = 260;
  const tekstur = new THREE.CanvasTexture(kanvas); tekstur.anisotropy = 4;
  const muka = new THREE.Mesh(new THREE.PlaneGeometry(160 / 71, 130 / 71), new THREE.MeshBasicMaterial({ map: tekstur, transparent: true, depthWrite: false, fog: false }));
  muka.position.set((65 - 65.5) / 71, 1.8 + (56 - 45) / 71, 0.325); badan.add(muka);
  let wajahKini = "";
  const pasangWajah = (n: Emosi | "biasa", kedip = false) => {
    const k = n + kedip; if (k === wajahKini) return; wajahKini = k;
    xw.setTransform(1, 0, 0, 1, 0, 0); xw.clearRect(0, 0, 320, 260); xw.setTransform(2, 0, 0, 2, 30, 40); // sudut kiri atas = (-15, -20)
    wajahKanvas(xw, n, kedip); tekstur.needsUpdate = true;
  };
  pasangWajah("biasa");
  const anggota = (kaki: boolean, x: number) => {
    const s = new Sketsa();
    s.tambah(tabung(0.055, 0.055, 0.46, 6), TINTA, { p: [0, -0.22, 0], tepi: 100 });
    if (kaki) s.tambah(bola(0.15, 9), W.gelap, { p: [0, -0.44, 0.07], s: [1, 0.7, 1.35], tepi: 100 });
    else s.tambah(bola(0.1, 8), "#f7a3b5", { p: [0, -0.48, 0], tepi: 100 });
    const h = s.bangun(); h.position.set(x, kaki ? 0.55 : 1.15, 0);
    return h;
  };
  const kaki = [anggota(true, -0.24), anggota(true, 0.24)], tangan = [anggota(false, -0.62), anggota(false, 0.62)];
  g.add(badan, ...kaki, ...tangan);
  const semua = [badan, ...kaki, ...tangan];
  return {
    grup: g,
    gerak(jalan: number, laju: number, t: number, lambai: number, denyut: number, emosi: Emosi | null, g: Gaya | null) {
      const a = Math.sin(jalan * 3.4) * 0.75 * laju, kiri = g?.ta ?? 0, kanan = Math.max(lambai, g?.tb ?? 0), kibas = Math.sin(t * 9) * 0.25;
      kaki[0].rotation.x = a; kaki[1].rotation.x = -a;
      tangan[0].rotation.set(-a * (1 - kiri), 0, -0.3 - kiri * (2.3 + kibas)); tangan[1].rotation.set(a * (1 - kanan), 0, 0.3 + kanan * (2.3 + kibas));
      badan.position.y = Math.abs(Math.cos(jalan * 3.4)) * 0.09 * laju + Math.sin(t * 2) * 0.012;
      badan.rotation.z = Math.sin(jalan * 3.4) * 0.05 * laju; badan.rotation.x = laju * 0.1; // condong ke depan saat berlari
      pasangWajah(emosi ?? "biasa", !emosi && t % 4.3 > 4.15);
      semua.forEach((s) => s.segar(denyut));
    },
  };
}

/** Papan kecil berisi logo teknologi. */
export function buatBendera(id: KunciTeknologi): THREE.Group {
  const t = teknologi[id];
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 256);
  x.translate(38, 38); x.scale(7.5, 7.5); x.fillStyle = t.warna;
  if (t.path) x.fill(new Path2D(t.path));
  else {
    x.beginPath(); x.roundRect(2, 6, 20, 15, 4.5); x.fill(); x.fillRect(11.2, 2, 1.6, 4); x.beginPath(); x.arc(12, 2, 1.9, 0, 7); x.fill();
    x.fillStyle = "#fff"; [8.2, 15.8].forEach((a) => { x.beginPath(); x.arc(a, 12.5, 2, 0, 7); x.fill(); }); x.fillRect(8.8, 16.6, 6.4, 1.5);
  }
  const g = new THREE.Group();
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  const kain = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  kain.position.set(0, 1.28, 0.09); kain.scale.setScalar(1.22);
  const s = new Sketsa();
  s.tambah(kotak(0.13, 1, 0.1), W.kayu, { p: [0, 0.4, -0.06] }); s.tambah(kotak(1.6, 1.6, 0.1), W.putih, { p: [0, 1.28, 0.02] });
  const tiang = s.bangun(); tiang.name = "tiang";
  g.add(tiang, kain);
  return g;
}
