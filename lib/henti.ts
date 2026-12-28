import { proyek } from "@/data/isi";

/* Hubungan antara posisi scroll di bagian proyek dan posisi Setip di jalan.
   Di tiap proyek ada waktu berhenti, jadi tidak semua scroll membuat Setip berpindah. */

export const jumlahHenti = proyek.length + 1;
const A = 0.27, B = 0.73;

/** Posisi scroll 0..1 menjadi posisi jalan 0..jumlahHenti-1. */
export function henti(p: number) {
  const x = p * (jumlahHenti - 1), i = Math.min(jumlahHenti - 2, Math.floor(x)), t = Math.min(1, Math.max(0, (x - i - A) / (B - A)));
  return i + t * t * (3 - 2 * t);
}

/** Kebalikannya: posisi jalan menjadi posisi scroll. */
export function scrollUntuk(s: number) {
  const i = Math.floor(s), g = s - i;
  if (g < 1e-4) return i / (jumlahHenti - 1);
  return (i + A + (B - A) * (0.5 - Math.sin(Math.asin(1 - 2 * g) / 3))) / (jumlahHenti - 1);
}
