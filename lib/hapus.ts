/* Kanvas 2D yang bisa dihapus: coretan di layar awal dan arang di bagian kontak. */
export type Hapusan = { sapu: (x: number, y: number, r: number) => void; ulang: () => void; lebar: () => number; tinggi: () => number };

export function buatHapusan(c: HTMLCanvasElement, jenis: "sampul" | "kontak"): Hapusan {
  const x = c.getContext("2d")!;
  let w = 0, h = 0, lama: [number, number] | null = null;
  const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const ulang = () => {
    const d = Math.min(2, window.devicePixelRatio || 1);
    w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0); x.lineCap = x.lineJoin = "round"; x.globalCompositeOperation = "source-over"; lama = null;
    if (jenis === "sampul") {
      x.fillStyle = "#fbfaf6"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#cdd5e6"; for (let a = 14; a < w; a += 28) for (let b = 14; b < h; b += 28) x.fillRect(a, b, 2, 2);
      const n = Math.round((w * h) / 9000);
      for (let i = 0; i < n; i++) {
        x.strokeStyle = ["#2f55c8", "#23294a", "#2f55c8", "#8c93b0", "#ee7f98"][i % 5]; x.lineWidth = 1.8 + rnd() * 1.8;
        let px = rnd() * w, py = rnd() * h; const m = rnd(), besar = 26 + rnd() * 74;
        x.beginPath();
        if (m < 0.5) for (let t = 0; t < 110; t++) x.lineTo(px + t * besar * 0.04 + Math.cos(t * 0.29) * besar * 0.55, py + Math.sin(t * 0.29) * besar * 0.55 + rnd() * 1.5);
        else if (m < 0.8) for (let t = 0; t < 15; t++) x.lineTo(px + t * 10 + rnd() * 8, py + (t % 2 ? -besar : besar) * 0.55 + rnd() * 12);
        else for (let t = 0; t < 7; t++) { x.moveTo(px, py); px += (rnd() - 0.5) * 190; py += (rnd() - 0.5) * 120; x.lineTo(px, py); }
        x.stroke();
      }
    } else {
      x.fillStyle = "#5b6072"; x.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 420; i++) { const a = rnd() * w, b = rnd() * h, l = 18 + rnd() * 46; x.strokeStyle = rnd() > 0.5 ? "rgba(35,41,74,.32)" : "rgba(255,255,255,.12)"; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b - l * 0.75); x.stroke(); }
      x.globalCompositeOperation = "destination-out"; x.strokeStyle = "#000"; x.lineWidth = 7; // tepi tidak rata
      x.beginPath(); for (let t = 0; t <= 60; t++) x.lineTo((t / 60) * w, rnd() * 9); for (let t = 60; t >= 0; t--) x.lineTo((t / 60) * w, h - rnd() * 9); x.stroke();
    }
  };
  return {
    ulang, lebar: () => w, tinggi: () => h,
    sapu(px, py, r) {
      x.globalCompositeOperation = "destination-out"; x.strokeStyle = "rgba(0,0,0,.9)";
      const [a, b] = lama && Math.hypot(lama[0] - px, lama[1] - py) < 260 ? lama : [px, py];
      for (let i = 0; i < 4; i++) { const g = r * 0.16; x.lineWidth = r * (1.7 + rnd() * 0.3); x.beginPath(); x.moveTo(a + (rnd() - 0.5) * g, b + (rnd() - 0.5) * g); x.lineTo(px + (rnd() - 0.5) * g, py + (rnd() - 0.5) * g + 0.1); x.stroke(); }
      lama = [px, py];
    },
  };
}
