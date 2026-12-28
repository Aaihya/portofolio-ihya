import type { NextConfig } from "next";

const config: NextConfig = {
  // CV memuat nomor HP, jadi berkasnya jangan sampai muncul di hasil pencarian Google.
  headers: async () => [{ source: "/CV-Muhammad-Ihya-Abdillah.pdf", headers: [{ key: "X-Robots-Tag", value: "noindex, noarchive" }] }],
};
export default config;
