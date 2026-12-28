/* Emosi Setip. Satu daftar bentuk dipakai untuk Setip 2D (SVG) dan Setip 3D (kanvas),
   jadi wajahnya selalu sama. Koordinatnya mengikuti viewBox di components/Setip.tsx. */

export type Emosi = "senang" | "geli" | "kaget" | "malu" | "ngambek" | "sedih" | "pusing" | "keren" | "cinta" | "mikir" | "ngantuk";
export type Reaksi = [Emosi, string];
type Bentuk = { d: string; isi?: string; garis?: string; tebal?: number; kelas?: string };

const T = "#23294a", PIPI = "#ee7f98", MULUT = "#b8405c", LIDAH = "#ff9db0", AIR = "#7cc4f5", MERAH = "#e2574c", KUNING = "#ffb703";
const bulat = (x: number, y: number, a: number, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
const hati = (x: number, y: number, s: number) => `M${x} ${y + s}C${x - s * 1.7} ${y - s * 0.1} ${x - s} ${y - s * 1.25} ${x} ${y - s * 0.4}C${x + s} ${y - s * 1.25} ${x + s * 1.7} ${y - s * 0.1} ${x} ${y + s}z`;
const pusar = (x: number, y: number) => { let d = `M${x} ${y}`; for (let i = 1; i < 22; i++) d += `L${(x + Math.cos(i * 0.62) * i * 0.56).toFixed(1)} ${(y + Math.sin(i * 0.62) * i * 0.6).toFixed(1)}`; return d; };
const bintang = (x: number, y: number, r: number) => { let d = ""; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r; d += `${i ? "L" : "M"}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; } return `${d}z`; };

const garis = (d: string, tebal = 4.5, warna = T): Bentuk => ({ d, garis: warna, tebal });
const mata = (x: number, y = 56, a = 12, b = 14): Bentuk => ({ d: bulat(x, y, a, b), isi: "#fff", garis: T, tebal: 4 });
const pupil = (x: number, y: number, r = 5): Bentuk => ({ d: bulat(x, y, r), isi: T });
const pipi = (r = 6): Bentuk[] => [{ d: bulat(40, 75, r, r * 0.62), isi: PIPI }, { d: bulat(93, 75, r, r * 0.62), isi: PIPI }];
const simbol = (b: Bentuk): Bentuk => ({ ...b, kelas: "simbol" });
const tawa: Bentuk[] = [{ d: "M53 73q14 4 28 0-1 20-14 20T53 73z", isi: MULUT, garis: T, tebal: 4 }, { d: "M60 88q7-6 14 0-7 6-14 0z", isi: LIDAH }];

export const wajah: Record<Emosi | "biasa", Bentuk[]> = {
  biasa: [mata(54), mata(80), pupil(54, 57), pupil(80, 57), garis("M60 79q8 7 16 0", 4)],
  senang: [garis("M43 60q11-15 22 0M69 60q11-15 22 0", 5), ...tawa, ...pipi(), simbol(garis("M118 6v14M111 13h14", 4, KUNING)), simbol(garis("M131 27v8M127 31h8", 3.5, KUNING))],
  geli: [garis("M44 48l16 9-16 9M90 48l-16 9 16 9", 5), ...tawa, ...pipi(7), simbol({ d: "M112 40q9 8 3 13-8 1-8-6 1-5 5-7z", isi: AIR, garis: T, tebal: 2.5 })],
  kaget: [mata(53, 55, 14, 17), mata(82, 55, 14, 17), pupil(53, 55, 3.4), pupil(82, 55, 3.4), garis("M43 32q9-6 18-1M74 31q9-5 18 1", 4), { d: bulat(67, 85, 6, 8), isi: MULUT, garis: T, tebal: 4 }, simbol(garis("M120 2v19", 7, MERAH)), simbol(garis("M120 33v.5", 8, MERAH))],
  malu: [mata(54), mata(80), pupil(48, 63), pupil(74, 63), garis("M42 43q6-6 15-7M92 43q-6-6-15-7", 4), garis("M57 83q5-6 10 0t10 0", 4), ...pipi(9), garis("M36 77l3-5M41 78l3-5M90 78l3-5M95 77l2-4", 2.5, "#d4506e")],
  ngambek: [mata(54, 58), mata(80, 58), pupil(56, 59), pupil(78, 59), garis("M41 41l22 9M93 41l-22 9", 6), garis("M57 87q10-10 20 0", 5), ...pipi(7), simbol(garis("M112 6q8 1 7-7M127-1q-1 8 7 7M134 19q-8-1-7 7M119 26q1-8-7-7", 4, MERAH))],
  sedih: [mata(54, 58), mata(80, 58), pupil(54, 63), pupil(80, 63), garis("M42 45l18-8M92 45l-18-8", 4.5), garis("M57 88q10-11 20 0", 5), { d: "M46 72q-8 11 0 14 8-3 0-14z", isi: AIR, garis: T, tebal: 2.5, kelas: "tetes" }],
  pusing: [mata(54), mata(80), garis(pusar(54, 56), 2.6), garis(pusar(80, 56), 2.6), garis("M53 84q5-7 9 0t9 0 9 0", 4), simbol({ d: bintang(114, 10, 8), isi: KUNING, garis: T, tebal: 2.5 }), simbol({ d: bintang(131, 27, 6), isi: KUNING, garis: T, tebal: 2.5 })],
  keren: [{ d: "M36 45h62l-3 13q-2 11-13 11-10 0-12-13h-6q-2 13-12 13-11 0-13-11z", isi: T, garis: T, tebal: 3 }, garis("M44 51l6 9M74 51l6 9", 3, "#8fa0d8"), garis("M58 83q12 6 21-5", 5), simbol(garis("M119 4v18M110 13h18", 4, KUNING))],
  cinta: [{ d: hati(53, 56, 12), isi: "#e8476a", garis: T, tebal: 3 }, { d: hati(81, 56, 12), isi: "#e8476a", garis: T, tebal: 3 }, ...tawa, ...pipi(), simbol({ d: hati(114, 24, 8), isi: "#e8476a", garis: T, tebal: 2.5 }), simbol({ d: hati(131, 8, 6), isi: PIPI, garis: T, tebal: 2.5 })],
  mikir: [mata(54), mata(80), pupil(58, 50), pupil(84, 50), garis("M42 38h20M73 31q9-5 18 2", 4.5), garis("M61 84l13-4", 5), simbol(garis("M112 9q1-8 9-7 8 2 6 9-2 5-8 8v5", 5, "#2f55c8")), simbol(garis("M119 34v.5", 6, "#2f55c8"))],
  ngantuk: [mata(54), mata(80), { d: "M42 56q0-15 12-15t12 15zM68 56q0-15 12-15t12 15z", isi: "#f7a3b5", garis: T, tebal: 4 }, pupil(54, 63, 4), pupil(80, 63, 4), { d: bulat(67, 85, 7, 6), isi: MULUT, garis: T, tebal: 4 }, simbol(garis("M108 24h12l-12 13h12", 4, "#2f55c8")), simbol(garis("M124 4h9l-9 10h9", 3.5, "#2f55c8"))],
};

/** Isi SVG untuk satu emosi. */
export const wajahSvg = (n: Emosi) => wajah[n].map((b) => `<path d="${b.d}" fill="${b.isi ?? "none"}" stroke="${b.garis ?? "none"}" stroke-width="${b.tebal ?? 0}"${b.kelas ? ` class="${b.kelas}"` : ""}/>`).join("");

/** Menggambar wajah yang sama di kanvas, untuk Setip 3D. */
export function wajahKanvas(x: CanvasRenderingContext2D, n: Emosi | "biasa", kedip: boolean) {
  x.lineCap = x.lineJoin = "round";
  const gambar = (b: Bentuk) => {
    const p = new Path2D(b.d);
    if (b.isi) { x.fillStyle = b.isi; x.fill(p); }
    if (b.garis) { x.strokeStyle = b.garis; x.lineWidth = b.tebal!; x.stroke(p); }
  };
  if (n === "biasa" && kedip) [garis("M43 57h22M69 57h22", 4.5), wajah.biasa[4]].forEach(gambar); else wajah[n].forEach(gambar);
}

/* Gerak badan. y dan x dalam tinggi badan, putar dalam derajat, tangan 0 = turun, 1 = naik. */
export type Gaya = { x: number; y: number; putar: number; sx: number; sy: number; ta: number; tb: number };
export const LAMA_EMOSI = 3.6;
const lunak = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const lompat = (u: number, lama: number, tinggi: number) => (u > 0 && u < lama ? Math.sin((u / lama) * Math.PI) * tinggi : 0);

export function gaya(n: Emosi | "loncat", u: number): Gaya {
  const g: Gaya = { x: 0, y: 0, putar: 0, sx: 1, sy: 1, ta: 0, tb: 0 };
  if (n === "loncat") { g.y = lompat(u, 0.45, 0.16); return g; }
  const e = lunak(u / 0.18) * (1 - lunak((u - LAMA_EMOSI + 0.4) / 0.4)), s = Math.sin;
  if (n === "senang") { g.y = Math.abs(s(u * 6.5)) * 0.11; g.ta = g.tb = 1; }
  if (n === "geli") { g.x = s(u * 40) * 0.012; g.putar = s(u * 17) * 5; g.ta = 0.25; g.tb = 0.25; }
  if (n === "kaget") { g.y = lompat(u, 0.5, 0.26); g.sy = u < 0.5 ? 1.1 : 1.03; g.sx = 2 - g.sy; g.ta = g.tb = 0.85; }
  if (n === "malu") { g.putar = s(u * 3) * 6; g.sy = 0.96; }
  if (n === "ngambek") { g.x = s(u * 46) * 0.009 * (u < 1.4 ? 1 : 0.3); g.y = Math.abs(s(u * 9)) * 0.03; g.ta = g.tb = 0.3; }
  if (n === "sedih") { g.sy = 0.93; g.putar = 4 + s(u * 1.8) * 2; }
  if (n === "pusing") { g.putar = s(u * 4.6) * 13; g.x = s(u * 4.6) * 0.05; }
  if (n === "keren") { g.putar = -7; g.tb = 0.7; }
  if (n === "cinta") { g.sx = g.sy = 1 + Math.abs(s(u * 5.5)) * 0.07; g.y = Math.abs(s(u * 5.5)) * 0.03; }
  if (n === "mikir") { g.putar = 5; g.tb = 0.55; }
  if (n === "ngantuk") { g.putar = s(u * 1.7) * 7; g.sy = 0.96; }
  return { x: g.x * e, y: g.y * e, putar: g.putar * e, sx: 1 + (g.sx - 1) * e, sy: 1 + (g.sy - 1) * e, ta: g.ta * e, tb: g.tb * e };
}
