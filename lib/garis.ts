import { perjalanan } from "@/data/isi";

/* Satu garis tanpa putus yang melewati semua gambar di bagian Perjalanan. */
const JARAK = 560, B = 400;
export const TINGGI_JALUR = 560;
export const LEBAR_JALUR = perjalanan.length * JARAK + 260;

const gambar: Record<(typeof perjalanan)[number]["gambar"], (x: number) => string> = {
  rumah: (x) => `V270 L${x - 28} 272 L${x + 92} 158 L${x + 124} 190 V160 H${x + 148} V212 L${x + 212} 272 L${x + 184} 270 V${B} H${x + 122} V312 H${x + 72} V${B} H${x + 184}`,
  sekolah: (x) => `V262 H${x + 88} V212 L${x + 134} 172 V74 L${x + 188} 90 L${x + 134} 110 V172 L${x + 180} 212 V262 H${x + 270} V${B} H${x + 160} V322 Q${x + 134} 296 ${x + 108} 322 V${B} H${x + 60} V352 H${x + 30} V310 H${x + 60} V352 V${B} H${x + 270}`,
  kampus: (x) => `V258 H${x - 16} V240 L${x + 126} 160 L${x + 268} 240 V258 H${x + 252} V${B} H${x + 212} V258 H${x + 176} V${B} H${x + 144} V258 H${x + 108} V${B} H${x + 76} V258 H${x + 40} V${B} H${x + 252}`,
  orang: (x) => [0, 92, 184].map((d, i) => { const a = x + d, t = i === 1 ? -44 : 0; return `C${a + 4} ${318 + t} ${a + 26} ${312 + t} ${a + 40} ${304 + t} C${a - 8} ${276 + t} ${a + 12} ${226 + t} ${a + 48} ${228 + t} C${a + 86} ${228 + t} ${a + 102} ${276 + t} ${a + 58} ${304 + t} C${a + 74} ${312 + t} ${a + 94} ${318 + t} ${a + 92} ${B}`; }).join(" "),
  piala: (x) => `H${x + 62} V372 H${x + 88} Q${x + 112} 356 ${x + 110} 316 Q${x + 62} 300 ${x + 54} 180 C${x - 6} 172 ${x - 2} 262 ${x + 68} 256 L${x + 54} 180 H${x + 198} L${x + 184} 256 C${x + 254} 262 ${x + 258} 172 ${x + 198} 180 Q${x + 190} 300 ${x + 142} 316 Q${x + 140} 356 ${x + 164} 372 H${x + 190} V${B}`,
  laptop: (x) => `L${x + 34} 352 V196 Q${x + 34} 186 ${x + 44} 186 H${x + 232} Q${x + 242} 186 ${x + 242} 196 V352 H${x + 34} L${x + 242} 352 L${x + 276} ${B} H${x + 176} L${x + 170} 384 H${x + 108} L${x + 102} ${B} H${x + 276}`,
  tanya: (x) => `H${x + 110} V312 C${x + 110} 252 ${x + 186} 252 ${x + 186} 192 C${x + 186} 120 ${x + 50} 120 ${x + 46} 196`,
};

export const garisPerjalanan = perjalanan.reduce((d, p, i) => {
  const x = 120 + i * JARAK, a = i ? x - 250 : 0;
  const sambung = i === 0 ? `M-40 ${B + 10} Q40 ${B - 12} ${x} ${B}`
    : i % 2 ? ` C${a + 60} ${B + 26} ${a + 90} ${B - 24} ${x} ${B}`
    : ` C${a + 100} ${B + 16} ${a + 190} ${B - 20} ${a + 168} ${B - 62} C${a + 150} ${B - 88} ${a + 112} ${B - 56} ${a + 138} ${B - 22} C${a + 160} ${B + 6} ${x - 40} ${B + 4} ${x} ${B}`;
  return `${d}${sambung} ${gambar[p.gambar](x)}`;
}, "");
