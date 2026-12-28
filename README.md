# Portofolio Ihya, versi buku catatan

Next.js, TypeScript, Three.js, dan GSAP. Tokohnya Setip, si penghapus.

## Menjalankan di laptop

Butuh Node.js 20.9 atau lebih baru. Buka terminal di folder yang berisi `package.json`, lalu:

    npm install
    npm run dev

Buka http://localhost:3000

## Mengganti isi

Semua tulisan ada di `data/isi.ts`: profil, isi kertas, perjalanan, keahlian, proyek, dan ucapan Setip.

- `teknologi` pada proyek menentukan papan logo dan bangunannya. Contoh: `["docker"]` menampilkan logo Docker dan pelabuhan. Bangunannya dirakit otomatis saat didekati, dan posisinya berselang-seling kiri dan kanan.
- `tautan` pada proyek menampilkan tombol di kartu. PHM dan Zoa Course sengaja tidak diberi tautan.
- Teknologi baru ditambahkan di `lib/teknologi.ts`.
- `tampilkanContoh` mengatur apakah proyek bertanda `contoh` ikut tampil (sekarang `false`).

## Letak kode

- `lib/tiga/sketsa.ts`: gaya gambar tangan untuk benda 3D (garis goyang, arsiran, warna)
- `lib/tiga/benda.ts`: bangunan, pohon, robot, warung, dan Setip 3D
- `lib/tiga/adegan*.ts`: satu file untuk tiap bagian 3D
- `lib/jalankan.ts`: scroll, tombol, dan animasi halaman
- `lib/emosi.ts`: wajah dan gerak Setip untuk tiap emosi. Ucapannya ada di `data/isi.ts`, bagian `reaksi`
- `lib/henti.ts`: perhentian Setip di jalan proyek
- `public/CV-Muhammad-Ihya-Abdillah.pdf`: CV yang bisa diunduh. Timpa berkasnya dengan nama yang sama kalau ada versi baru
- `lib/cat.ts`: nama di halaman terakhir yang bisa diwarnai
- `lib/tiga/jalan.ts`: garis jalan dan petak lonjong di bagian proyek
- `components/Setip.tsx`: Setip 2D

## Tanpa internet

`public/sw.js` menyimpan halaman permainan (`public/bermain.html`) di perangkat pengunjung. Kalau berkas permainan diubah, naikkan `VERSI` di `sw.js`. Permainannya juga muncul di halaman 404.

## Deploy ke Vercel

    git init
    git add .
    git commit -m "Portofolio versi buku catatan"
    git branch -M main
    git remote add origin URL_REPO_KAMU
    git push -u origin main

Lalu di vercel.com pilih Add New, Project, impor repo-nya, dan klik Deploy.

Logo teknologi berasal dari paket `simple-icons`. Mereknya tetap milik masing-masing pemilik.
