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
    "Tinggal di Bekasi. Kuliah di",
    "==Universitas Pendidikan Indonesia==,",
    "jurusan Pendidikan Sistem dan",
    "Teknologi Informasi.",
    "",
    "Saya ~~cuma~~ merancang tampilan,",
    "lalu membangun ==aplikasi webnya==.",
    "",
    "Paling betah di proyek yang mulai",
    "dari ngobrol dengan penggunanya.",
  ],
};

export const langkah = [
  { judul: "Semua mulai dari coretan.", isi: "Garisnya ke mana-mana, dan memang begitu seharusnya." },
  { judul: "Yang salah dihapus.", isi: "Garis bantu hilang, bentuknya mulai kelihatan." },
  { judul: "Yang pas ditebalkan.", isi: "Alur, tampilan, dan data mulai saling cocok." },
  { judul: "Sampai jadi sesuatu yang bermanfaat untuk orang lain.", isi: "Baru di sini saya berhenti menghapus." },
];

/* `gambar` menentukan bentuk yang digoreskan pulpen: rumah, sekolah, kampus, orang, piala, laptop, tanya */
export const perjalanan: { gambar: "rumah" | "sekolah" | "kampus" | "orang" | "piala" | "laptop" | "tanya"; judul: string; isi: string }[] = [
  { gambar: "rumah", judul: "Bekasi", isi: "Rumah, dan titik awal garis ini." },
  { gambar: "sekolah", judul: "SMA Future Gate", isi: "Jurusan IPA." },
  { gambar: "kampus", judul: "Universitas Pendidikan Indonesia", isi: "Pendidikan Sistem dan Teknologi Informasi." },
  { gambar: "orang", judul: "Himpunan Mahasiswa", isi: "Staf bidang Pendidikan, terpilih jadi staf terbaik Triwulan I." },
  { gambar: "piala", judul: "Digdaya x Hackathon 2026", isi: "Semifinalis, diadakan Bank Indonesia." },
  { gambar: "laptop", judul: "Sertifikat", isi: "MikroTik (MTCNA) dan AWS Academy." },
  { gambar: "tanya", judul: "Berikutnya?", isi: "Semoga diri ini bisa melangkah lebih jauh dan membantu lebih banyak orang." },
];

/* Mengikuti daftar keahlian di LinkedIn. Jumlah kata per kelompok bebas, ukurannya menyesuaikan. */
export const keahlian = [
  { judul: "Bahasa", kata: ["Python", "TypeScript", "JavaScript"], isi: "Huruf-huruf sebelum jadi cerita." },
  { judul: "Web", kata: ["Next.js", "Node.js", "FastAPI", "Django", "REST API"], isi: "Tampilan di depan, data di belakang." },
  { judul: "Rancangan", kata: ["Figma", "UI Design", "UX Design", "User Research", "Prototyping", "Usability Testing"], isi: "Dari wawancara sampai layar yang bisa diklik." },
  { judul: "AI", kata: ["Machine Learning", "Generative AI", "RAG", "Prompt Engineering"], isi: "Model yang menjawab dari dokumen, bukan dari tebakan." },
  { judul: "Data", kata: ["Data Science", "Data Engineering", "Apache Kafka"], isi: "Membaca pola dari yang kelihatannya acak." },
  { judul: "Jaringan dan cloud", kata: ["AWS", "Google Cloud", "MikroTik", "DevOps"], isi: "Supaya yang dibangun bisa sampai ke pengguna." },
  { judul: "Kerja bareng", kata: ["Kepemimpinan", "Kerja Tim", "Public Speaking", "Design Thinking"], isi: "Yang tidak kelihatan di kode, tapi terasa di tim." },
];

export type NamaBenda = "pasar" | "kelas" | "pabrik" | "arsip" | "desa" | "pelabuhan" | "kota" | "themis" | "papan";

export type Proyek = {
  nama: string;
  keterangan: string;
  cerita: string;              // proyek ini untuk apa dan untuk siapa
  peran?: string;              // satu baris pendek, misalnya "Frontend dan UI/UX"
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
    cerita: "Tempat mahasiswa menemukan makanan, minuman, dan produk UMKM di sekitar kampus. Pemilik usahanya jadi lebih mudah dikenal tanpa harus jauh-jauh promosi.",
    teknologi: ["figma"], benda: "pasar", celetuk: "Lapar nggak? Saya sih makan pensil.",
  },
  {
    nama: "Rangka Hak", keterangan: "Techcomfest 2027, tim",
    cerita: "Peta hak untuk warga yang bingung mulai dari mana saat kena masalah hukum, dari kos digusur sampai upah tidak dibayar. Cukup cerita, lalu muncul langkah dan surat yang siap dicetak.",
    teknologi: ["nextjs", "ai", "tailwind"], benda: "themis", celetuk: "Matanya ditutup biar adil, bukan karena ngantuk.",
  },
  {
    nama: "Zoa Course", keterangan: "Website tempat les",
    cerita: "Website untuk tempat les Zoa Course, supaya orang tua dan calon murid bisa mengenal tempatnya sebelum datang.",
    peran: "Landing page dan tampilan",
    teknologi: ["laravel", "php"], celetuk: "Di kelas, saya paling sering dipinjam.",
  },
  {
    nama: "EchoFactory", keterangan: "COMPFEST 18, tim",
    cerita: "Mendeteksi mesin pabrik yang mulai bermasalah dari suaranya, sebelum telanjur rusak. Riwayat kesehatan tiap mesin dicatat di blockchain supaya tidak bisa diubah diam-diam.",
    teknologi: ["nextjs", "python", "ai"], benda: "pabrik", celetuk: "Ssst, robotnya lagi dengerin mesin.",
  },
  {
    nama: "Chatbot Legal", keterangan: "Proyek akhir Dicoding",
    cerita: "Membantu tim legal mencari jawaban dari tumpukan dokumen hukum. Jawabannya diambil dari dokumen, jadi bisa ditelusuri lagi sumbernya.",
    teknologi: ["ai"], benda: "arsip", celetuk: "Pasal sebanyak ini, untung ada yang bacain.",
  },
  {
    nama: "TransparanDesa", keterangan: "GEMASTIK, tim",
    cerita: "Supaya warga tahu ke mana Dana Desa dipakai. Dokumen anggaran yang tebal diubah jadi grafik yang mudah dibaca, dan warga bisa melapor kalau ada yang tidak sesuai.",
    teknologi: ["nextjs", "python", "ai"], benda: "desa", celetuk: "Yang ini nggak boleh ada yang dihapus.",
  },
  {
    nama: "Proyek Docker", keterangan: "Contoh, ganti isinya",
    cerita: "Tulis proyek ini untuk siapa dan masalah apa yang diselesaikan. Dua kalimat sudah cukup.",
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
