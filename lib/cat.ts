import { profil } from "@/data/isi";

/* Nama besar di halaman terakhir. Hurufnya polos, lalu diwarnai dengan kursor atau jari. */
export const WARNA = ["#f58ca5", "#ffc53d", "#57bf7c", "#4f93ec", "#9a80e6", "#ff9a4d"];
export const LEBAR_NAMA = 900, TINGGI_NAMA = 330;

export function buatCat(c: HTMLCanvasElement, font: string) {
  const x = c.getContext("2d")!, cat = document.createElement("canvas"), y = cat.getContext("2d")!, isi = document.createElement("canvas"), z = isi.getContext("2d")!;
  cat.width = LEBAR_NAMA; cat.height = TINGGI_NAMA; y.lineCap = y.lineJoin = "round";
  let skala = 1, lama: [number, number] | null = null, jarak = 0, kotor = true;
  let kena: { x0: number; x1: number } | null = null; // dari huruf mana sampai mana yang sudah diwarnai
  const huruf = [...profil.panggilan];
  const tiap = (x: CanvasRenderingContext2D, f: (h: string) => void) => huruf.forEach((h, i) => {
    const px = [16, 170, 400, 600][i] ?? 16 + i * 190, py = i === 2 ? 232 : 246;
    x.save(); x.translate(px + 80, 180); x.rotate(([-3, 2, -2, 3][i % 4] * Math.PI) / 180); x.translate(-px - 80, -180); x.translate(px, py); f(h); x.restore();
  });
  // Batas atas dan bawah huruf di tiap kolom, supaya Setip hanya menggosok hurufnya.
  const LANGKAH = 10; let bentuk: ([number, number] | null)[] = [];
  const bacaBentuk = () => {
    const k = document.createElement("canvas"), g = k.getContext("2d", { willReadFrequently: true })!; k.width = LEBAR_NAMA / LANGKAH; k.height = TINGGI_NAMA / LANGKAH;
    g.scale(1 / LANGKAH, 1 / LANGKAH); g.font = `800 290px ${font}`; tiap(g, (h) => g.fillText(h, 0, 0));
    const d = g.getImageData(0, 0, k.width, k.height).data;
    bentuk = Array.from({ length: k.width }, (_, i) => { let a = -1, b = -1; for (let j = 0; j < k.height; j++) if (d[(j * k.width + i) * 4 + 3] > 90) { if (a < 0) a = j; b = j; } return a < 0 ? null : [a * LANGKAH, (b + 1) * LANGKAH]; });
  };
  const kolom = (px: number) => bentuk[Math.floor(px / LANGKAH)] ?? null;
  const ukur = () => {
    const d = Math.min(1.5, window.devicePixelRatio || 1);
    if (!c.clientWidth) return;
    if (!bentuk.length) bacaBentuk();
    skala = c.clientWidth / LEBAR_NAMA;
    c.width = c.clientWidth * d; c.height = c.clientHeight * d;
    x.setTransform(skala * d, 0, 0, skala * d, 0, 0); kotor = true;
  };
  return {
    ukur,
    /** Koordinat dalam ukuran gambar (900 x 330). */
    kuas(px: number, py: number, hapus = false) {
      const [a, b] = lama && Math.hypot(lama[0] - px, lama[1] - py) < 200 ? lama : [px, py];
      const q = kolom(px); if (!hapus && q && py > q[0] - 24 && py < q[1] + 24) kena = { x0: Math.min(kena?.x0 ?? px, px), x1: Math.max(kena?.x1 ?? px, px) };
      jarak += Math.hypot(px - a, py - b); lama = [px, py];
      y.globalCompositeOperation = hapus ? "destination-out" : "source-over";
      y.strokeStyle = hapus ? "#000" : WARNA[Math.floor(jarak / 420) % WARNA.length];
      // Beberapa sapuan tipis supaya terlihat seperti spidol, bukan garis komputer.
      for (let i = 0; i < 4; i++) {
        y.globalAlpha = hapus ? 1 : 0.5; y.lineWidth = hapus ? 112 : 20 + i * 11; const g = hapus ? 0 : (i - 1.5) * 5;
        y.beginPath(); y.moveTo(a + g, b - g); y.lineTo(px + g, py - g + 0.1); y.stroke();
      }
      y.globalAlpha = 1; kotor = true;
    },
    angkat() { lama = null; },
    /** Daerah yang berwarna, atau null kalau masih polos. */
    daerah: () => kena,
    /** Batas atas dan bawah huruf di sekitar px. */
    tinggiHuruf(px: number): [number, number] {
      let a = 1e4, b = -1; for (let r = 30; b < 0 && r < LEBAR_NAMA; r += 30) for (let x = px - r; x <= px + r; x += LANGKAH) { const q = kolom(x); if (q) { a = Math.min(a, q[0]); b = Math.max(b, q[1]); } }
      return b < 0 ? [0, TINGGI_NAMA] : [a, b];
    },
    kosongkan() { y.clearRect(0, 0, LEBAR_NAMA, TINGGI_NAMA); kena = null; lama = null; kotor = true; },
    keGambar(e: PointerEvent): [number, number] { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * LEBAR_NAMA, ((e.clientY - r.top) / r.height) * TINGGI_NAMA]; },
    gambar() {
      if (!kotor) return; kotor = false;
      // Isi huruf disusun di kanvas sendiri, lalu ditumpuk di atas garis tepinya supaya sambungan huruf tidak terlihat.
      isi.width = c.width; isi.height = c.height; z.setTransform(x.getTransform());
      z.font = x.font = `800 290px ${font}`; x.lineJoin = "round"; z.fillStyle = "#e6e8ef";
      tiap(z, (h) => z.fillText(h, 0, 0));
      z.globalCompositeOperation = "source-atop"; z.drawImage(cat, 0, 0, LEBAR_NAMA, TINGGI_NAMA);
      z.strokeStyle = "rgba(255,255,255,.16)"; z.lineWidth = 2; for (let i = -330; i < 900; i += 9) { z.beginPath(); z.moveTo(i, 330); z.lineTo(i + 250, 0); z.stroke(); }
      x.save(); x.clearRect(-50, -50, LEBAR_NAMA + 100, TINGGI_NAMA + 100);
      x.strokeStyle = "#23294a"; x.lineWidth = 15; tiap(x, (h) => x.strokeText(h, 0, 0));
      x.drawImage(isi, 0, 0, LEBAR_NAMA, TINGGI_NAMA);
      x.restore();
    },
  };
}
