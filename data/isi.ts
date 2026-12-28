import type { KunciTeknologi } from "@/lib/teknologi";

/* ------------------------------------------------------------------
   SEMUA TULISAN DI SITUS ADA DI FILE INI.
------------------------------------------------------------------- */

export const profil = {
  nama: "Muhammad Ihya Abdillah",
  panggilan: "Ihya",
  peran: "Fullstack dan UI/UX",
  kalimat: "Saya merancang dan membangun aplikasi web. Banyak yang saya coret, yang bagus saya simpan.",
  linkedin: "https://www.linkedin.com/in/ihyaabdillah",
  // Kosongkan ("") kalau belum ada. Tautannya otomatis disembunyikan.
  email: "",
  github: "https://github.com/Aaihya",
  cv: "", // taruh file di folder public, lalu isi misalnya "/cv.pdf"
};

/* Isi lembar kertas yang terbuka dari pesawat kertas.
   Bungkus kata dengan ~~dua gelombang~~ untuk dicoret, ==sama dengan== untuk distabilo. */
export const lembar = {
  judul: "Halo, saya Ihya",
  baris: [
    "Tinggal di Bekasi, kuliah di PSTI",
    "UPI Purwakarta.",
    "",
    "Saya ~~cuma~~ merancang tampilan,",
    "lalu membangun ==aplikasi webnya==.",
    "",
    "Paling betah di proyek yang mulai",
    "dari ngobrol dengan penggunanya.",
    "",
    "Sekarang: ==mencari tempat magang==,",
    "6 bulan, mulai Januari 2027.",
  ],
};

export const langkah = [
  { judul: "Semua mulai dari coretan.", isi: "Garisnya ke mana-mana, dan memang begitu seharusnya." },
  { judul: "Yang salah dihapus.", isi: "Garis bantu hilang, bentuknya mulai kelihatan." },
  { judul: "Yang pas ditebalkan.", isi: "Alur, tampilan, dan data mulai saling cocok." },
  { judul: "Sampai jadi sesuatu yang dipakai orang.", isi: "Baru di sini saya berhenti menghapus." },
];

/* `gambar` menentukan bentuk yang digoreskan pulpen: rumah, sekolah, kampus, orang, piala, laptop, tanya */
export const perjalanan: { gambar: "rumah" | "sekolah" | "kampus" | "orang" | "piala" | "laptop" | "tanya"; judul: string; isi: string }[] = [
  { gambar: "rumah", judul: "Bekasi", isi: "Rumah, dan titik awal garis ini." },
  { gambar: "sekolah", judul: "SMA Future Gate", isi: "Jurusan IPA." },
  { gambar: "kampus", judul: "UPI Purwakarta", isi: "Pendidikan Sistem dan Teknologi Informasi." },
  { gambar: "orang", judul: "HIMA PSTI", isi: "Staf bidang Pendidikan, staf terbaik Triwulan I." },
  { gambar: "piala", judul: "Digdaya x Hackathon 2026", isi: "Semifinalis, diadakan Bank Indonesia." },
  { gambar: "laptop", judul: "Sertifikat", isi: "MTCNA dan AWS." },
  { gambar: "tanya", judul: "Berikutnya?", isi: "Magang 6 bulan, mulai Januari 2027." },
];

export const keahlian = [
  { judul: "Rancangan", kata: ["Figma", "Wireframe", "Riset pengguna"], isi: "Dari wawancara sampai layar yang bisa diklik." },
  { judul: "Web", kata: ["Next.js", "Laravel", "PHP"], isi: "Tampilan di depan, data di belakang." },
  { judul: "AI", kata: ["RAG", "Fine-tuning", "Chatbot"], isi: "Model yang menjawab dari dokumen, bukan dari tebakan." },
  { judul: "Jaringan", kata: ["MikroTik", "AWS"], isi: "Supaya yang dibangun bisa sampai ke pengguna." },
];

export type NamaBenda = "pasar" | "kelas" | "pabrik" | "arsip" | "desa" | "pelabuhan" | "kota" | "themis" | "papan";

export type Proyek = {
  nama: string;
  keterangan: string;
  cerita: string;
  teknologi: KunciTeknologi[]; // jadi bendera logo di samping bangunan
  benda?: NamaBenda;           // kosongkan supaya dipilih otomatis dari teknologi
  celetuk: string;             // ucapan Setip saat sampai
  tautan?: { label: string; url: string }[];
  contoh?: boolean;            // true = isi sementara
};

export const tampilkanContoh = false; // true = proyek bertanda contoh ikut tampil

const semuaProyek: Proyek[] = [
  {
    nama: "Lokaloka", keterangan: "Proyek kuliah, UI/UX",
    cerita: "Mempertemukan mahasiswa dengan UMKM di sekitar kampus. Berangkat dari wawancara pengguna, lalu diuji lewat usability testing.",
    teknologi: ["figma"], benda: "pasar", celetuk: "Lapar nggak? Saya sih makan pensil.",
  },
  {
    nama: "Rangka Hak", keterangan: "Techcomfest 2027, tim",
    cerita: "Membantu warga yang bingung saat kena masalah hukum sehari-hari. Ceritanya diubah jadi peta langkah, lengkap dengan surat yang siap dicetak.",
    teknologi: ["nextjs", "ai", "tailwind"], benda: "themis", celetuk: "Matanya ditutup biar adil, bukan karena ngantuk.",
  },
  {
    nama: "Zoa Course", keterangan: "Website tempat les",
    cerita: "Merancang ulang tampilan website tempat les supaya sesuai dengan karakter tempatnya. Sistemnya dibangun oleh rekan saya.",
    teknologi: ["laravel", "php"], celetuk: "Di kelas, saya paling sering dipinjam.",
  },
  {
    nama: "EchoFactory", keterangan: "Proposal COMPFEST 18, tim",
    cerita: "Gagasan untuk pabrik: AI mendengarkan suara mesin, sementara riwayat kesehatan mesinnya dicatat di blockchain.",
    teknologi: ["ai"], benda: "pabrik", celetuk: "Ssst, robotnya lagi dengerin mesin.",
  },
  {
    nama: "Chatbot Legal", keterangan: "Proyek akhir Dicoding",
    cerita: "Chatbot untuk tim legal. Model Qwen2.5 dilatih ulang, lalu dihubungkan ke dokumen dengan RAG supaya jawabannya punya rujukan.",
    teknologi: ["ai"], benda: "arsip", celetuk: "Pasal sebanyak ini, untung ada yang bacain.",
  },
  {
    nama: "TransparanDesa", keterangan: "GEMASTIK, tim",
    cerita: "Membantu warga melihat ke mana Dana Desa dipakai. AI membaca dokumen anggaran yang tebal, lalu hasilnya tampil sebagai grafik yang mudah dipahami.",
    teknologi: ["nextjs", "python", "ai"], benda: "desa", celetuk: "Yang ini nggak boleh ada yang dihapus.",
  },
  {
    nama: "Proyek Docker", keterangan: "Contoh, ganti isinya",
    cerita: "Tulis masalah yang diselesaikan, bagian yang kamu kerjakan, dan hasilnya. Dua kalimat sudah cukup.",
    teknologi: ["docker", "postgresql"], celetuk: "Pausnya jangan dihapus ya.", contoh: true,
  },
  {
    nama: "Situs ini", keterangan: "Portofolio",
    cerita: "Buku catatan dua dan tiga dimensi. Semua bendanya dibuat dari kode, tanpa file model.",
    teknologi: ["nextjs", "threejs", "gsap"], celetuk: "Lho, ini kan rumah saya.",
  },
];
export const proyek = semuaProyek.filter((p) => tampilkanContoh || !p.contoh);

/* Celetukan Setip di tiap bagian. */
export const celetuk = {
  sampul: "Kamu scroll, saya jalan.",
  tentang: ["Itu pesawat atau CV?", "Oh, dua-duanya."],
  langkah: ["Berantakan. Saya suka.", "Bagian saya nih!", "Mulai rapi, kan?", "Cakep. Saya istirahat dulu."],
  perjalanan: "Itu si Pulpen. Tulisannya nggak bisa saya hapus.",
  keahlian: "Remah saya jangan dibuang, bisa jadi kata.",
};
