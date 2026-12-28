import type { Metadata, Viewport } from "next";
import "@fontsource-variable/shantell-sans";
import "./globals.css";
import { profil } from "@/data/isi";

export const metadata: Metadata = { title: `${profil.nama}, ${profil.peran}`, description: profil.kalimat };
export const viewport: Viewport = { themeColor: "#fbfaf6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
