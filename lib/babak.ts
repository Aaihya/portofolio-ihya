import { keahlian, proyek } from "@/data/isi";

/* Panjang tiap bagian, dalam satuan "persen tinggi layar" yang harus di-scroll.
   isi    = panjang isi bagian itu sendiri
   keluar = panjang transisi ke bagian berikutnya (bagian berikutnya sudah menunggu di bawahnya)
   awal   = berapa banyak transisi masuk yang lewat sebelum isinya mulai bergerak (0 sampai 1) */
export const babak = [
  { id: "sampul", nama: "Halaman depan", isi: 0, keluar: 110, awal: 0 },          // halaman terlipat jadi pesawat kertas
  { id: "tentang", nama: "Tentang saya", isi: 460, keluar: 50, awal: 0.45 },      // kertas membesar memenuhi layar
  { id: "proses", nama: "Cara kerja saya", isi: 380, keluar: 140, awal: 0.2 },    // kamera masuk ke kertas kuning di papan warung
  { id: "perjalanan", nama: "Perjalanan saya", isi: 440, keluar: 150, awal: 0.75 }, // halaman kuning dihapus Setip
  { id: "keahlian", nama: "Keahlian saya", isi: keahlian.length * 105, keluar: 130, awal: 0.6 }, // halaman direbahkan jadi lantai
  { id: "proyek", nama: "Proyek saya", isi: proyek.length * 118, keluar: 120, awal: 0.9 },       // halaman dibalik ke atas
  { id: "kontak", nama: "Kontak saya", isi: 0, keluar: 0, awal: 1 },
] as const;
export type IdBabak = (typeof babak)[number]["id"];

export const masukDari = (i: number) => (i ? babak[i - 1].keluar : 0);

/** Gaya untuk elemen section: tinggi total, dan tumpang tindih dengan bagian sebelumnya. */
export function gayaBabak(id: IdBabak): React.CSSProperties {
  const i = babak.findIndex((b) => b.id === id), b = babak[i], masuk = masukDari(i);
  return { "--tinggi": 100 + b.awal * masuk + b.isi + b.keluar, "--masuk": masuk, zIndex: id === "sampul" ? undefined : babak.length - i } as React.CSSProperties;
}
