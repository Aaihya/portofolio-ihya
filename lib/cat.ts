import { profil } from "@/data/isi";

/* Nama besar di halaman terakhir. Hurufnya polos, lalu diwarnai dengan kursor atau jari. */
const WARNA = ["#f58ca5", "#ffc53d", "#57bf7c", "#4f93ec", "#9a80e6", "#ff9a4d"];
export const LEBAR_NAMA = 900, TINGGI_NAMA = 330;

export function buatCat(c: HTMLCanvasElement, font: string) {
  const x = c.getContext("2d")!, cat = document.createElement("canvas"), y = cat.getContext("2d")!, isi = document.createElement("canvas"), z = isi.getContext("2d")!;
  cat.width = LEBAR_NAMA; cat.height = TINGGI_NAMA; y.lineCap = y.lineJoin = "round";
  let skala = 1, lama: [number, number] | null = null, jarak = 0, kotor = true;
  const huruf = [...profil.panggilan];
  const tiap = (x: CanvasRenderingContext2D, f: (h: string) => void) => huruf.forEach((h, i) => {
    const px = [16, 170, 400, 600][i] ?? 16 + i * 190, py = i === 2 ? 232 : 246;
    x.save(); x.translate(px + 80, 180); x.rotate(([-3, 2, -2, 3][i % 4] * Math.PI) / 180); x.translate(-px - 80, -180); x.translate(px, py); f(h); x.restore();
  });
  const ukur = () => {
    const d = Math.min(1.5, window.devicePixelRatio || 1);
    if (!c.clientWidth) return;
    skala = c.clientWidth / LEBAR_NAMA;
    c.width = c.clientWidth * d; c.height = c.clientHeight * d;
    x.setTransform(skala * d, 0, 0, skala * d, 0, 0); kotor = true;
  };
  return {
    ukur,
    /** Koordinat dalam ukuran gambar (900 x 330). */
    kuas(px: number, py: number, hapus = false) {
      const [a, b] = lama && Math.hypot(lama[0] - px, lama[1] - py) < 200 ? lama : [px, py];
      jarak += Math.hypot(px - a, py - b); lama = [px, py];
      y.globalCompositeOperation = hapus ? "destination-out" : "source-over";
      y.strokeStyle = hapus ? "#000" : WARNA[Math.floor(jarak / 420) % WARNA.length];
      // Beberapa sapuan tipis supaya terlihat seperti spidol, bukan garis komputer.
      for (let i = 0; i < 4; i++) {
        y.globalAlpha = hapus ? 1 : 0.5; y.lineWidth = hapus ? 90 : 20 + i * 11; const g = hapus ? 0 : (i - 1.5) * 5;
        y.beginPath(); y.moveTo(a + g, b - g); y.lineTo(px + g, py - g + 0.1); y.stroke();
      }
      y.globalAlpha = 1; kotor = true;
    },
    angkat() { lama = null; },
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
