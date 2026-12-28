import type { Metadata } from "next";
import Permainan from "@/components/Permainan";

export const metadata: Metadata = { title: "404, halamannya terhapus" };

export default function TidakAda() {
  return (
    <main className="halaman-gim">
      <link rel="stylesheet" href="/permainan.css" precedence="default" />
      <div>
        <svg className="angka" viewBox="0 0 560 240" aria-hidden="true">
          <defs><pattern id="arsir-404" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="13" height="13" fill="#fff" /><path d="M3 -1Q5 6 3 14M9.500 -1Q8 6 10 14" stroke="#2f55c8" strokeWidth="4.200" fill="none" /></pattern></defs>
          {["4", "0", "4"].map((a, i) => <text key={i} x={[20, 200, 380][i]} y="212" fontSize="250" fontWeight="800" fill="url(#arsir-404)" stroke="#23294a" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke" transform={`rotate(${[-4, 2, 5][i]} ${[95, 275, 455][i]} 130)`}>{a}</text>)}
        </svg>
        <h1>Halaman ini sudah dihapus Setip</h1>
      </div>
      <p className="sub">Atau memang belum pernah ada. Main sebentar, atau pulang saja.</p>
      <Permainan />
      <p className="aksi"><a href="/">Kembali ke portofolio</a></p>
    </main>
  );
}
