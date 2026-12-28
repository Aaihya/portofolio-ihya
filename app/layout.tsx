import type { Metadata, Viewport } from "next";
import "@fontsource-variable/shantell-sans";
import "./globals.css";
import { profil } from "@/data/isi";

const situs = "https://ihyaabdillah.vercel.app";
const ajakan = "Portofolio berupa buku catatan 2D dan 3D. Ikuti Setip si penghapus keliling proyek saya, atau pencet dia.";
export const metadata: Metadata = {
  metadataBase: new URL(situs),
  title: `${profil.nama}, ${profil.peran}`, description: profil.kalimat,
  // Kartu pratinjau saat tautannya dibagikan. Gambarnya app/opengraph-image.jpg.
  openGraph: { type: "website", url: situs, siteName: profil.nama, locale: "id_ID", title: `Portofolio ${profil.nama}, ${profil.peran}`, description: ajakan },
  twitter: { card: "summary_large_image", title: `Portofolio ${profil.nama}`, description: ajakan },
};
export const viewport: Viewport = { themeColor: "#fbfaf6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
