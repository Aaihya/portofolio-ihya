import {
  siApachekafka, siDocker, siFastapi, siFigma, siFlutter, siGsap, siLaravel, siMysql, siNextdotjs,
  siPhp, siPostgresql, siPython, siReact, siTailwindcss, siThreedotjs, siTypescript,
} from "simple-icons";
import type { NamaBenda, Proyek } from "@/data/isi";

/* Logo resmi diambil dari paket simple-icons. Untuk menambah teknologi:
   impor ikonnya di atas (cari di simpleicons.org), lalu tambah satu baris. */
type Teknologi = { nama: string; path?: string; warna: string; benda?: NamaBenda };

const dari = (
  i: { title: string; path: string; hex: string }, benda?: NamaBenda,
): Teknologi => ({ nama: i.title, path: i.path, warna: `#${i.hex}`, benda });

export const teknologi = {
  docker: dari(siDocker, "pelabuhan"),
  laravel: dari(siLaravel, "kelas"),
  nextjs: dari(siNextdotjs, "kota"),
  react: dari(siReact, "kota"),
  figma: dari(siFigma, "papan"),
  typescript: dari(siTypescript),
  tailwind: dari(siTailwindcss),
  gsap: dari(siGsap),
  threejs: dari(siThreedotjs),
  php: dari(siPhp, "kelas"),
  python: dari(siPython),
  fastapi: dari(siFastapi),
  kafka: dari(siApachekafka),
  flutter: dari(siFlutter),
  mysql: dari(siMysql),
  postgresql: dari(siPostgresql),
  ai: { nama: "AI", warna: "#2f9e6e" } as Teknologi, // memakai gambar robot sendiri
};
export type KunciTeknologi = keyof typeof teknologi;

export function bendaUntuk(s: Proyek): NamaBenda {
  if (s.benda) return s.benda;
  for (const t of s.teknologi) {
    const a = teknologi[t].benda;
    if (a) return a;
  }
  return "papan";
}
