import * as THREE from "three";
import { bersama, uLayar } from "./sketsa";

export type Adegan = {
  scene: THREE.Scene;
  kamera: THREE.PerspectiveCamera;
  /** p: posisi scroll 0..1 di bagian itu. t: detik. denyut: hitungan animasi gambar tangan. */
  gambar: (p: number, t: number, dt: number, denyut: number) => void;
  ukuran?: (aspek: number) => void;
  /** true = sedang ada gerakan yang harus digambar penuh walau halaman tidak digulir. */
  sibuk?: () => boolean;
};

/* Satu mesin WebGL dipakai bergantian oleh semua bagian,
   hasilnya disalin ke kanvas masing-masing. Lebih ringan daripada satu WebGL per bagian. */
let mesin: THREE.WebGLRenderer | null = null;
let gagal = false;
let L = 0, T = 0;

/* Tingkat kualitas, dari paling tajam ke paling ringan.
   tajam = batas kerapatan piksel, jeda = 3D digambar tiap berapa frame. */
const TINGKAT = [{ tajam: 1.5, jeda: 1 }, { tajam: 1.25, jeda: 1 }, { tajam: 1, jeda: 1 }, { tajam: 1, jeda: 2 }, { tajam: 0.8, jeda: 2 }, { tajam: 0.62, jeda: 3 }];
let tingkat = 0;
const skalaKini = () => { const d = window.devicePixelRatio || 1, b = TINGKAT[tingkat].tajam; return b < 1 ? b * Math.min(1, d) : Math.min(d, b); };
export const jedaGambar = () => TINGKAT[tingkat].jeda;

/** Turun satu tingkat. Mengembalikan false kalau sudah paling ringan. */
export function ringankan() {
  const s = skalaKini(), j = jedaGambar();
  while (tingkat < TINGKAT.length - 1) { tingkat++; if (skalaKini() !== s || jedaGambar() !== j) return true; }
  return false;
}

/** HP atau laptop dengan memori dan prosesor kecil. */
export function perangkatLemah() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }, inti = n.hardwareConcurrency ?? 8, memori = n.deviceMemory ?? 8;
  return memori <= 3 || inti <= 2 || (memori <= 4 && inti <= 4) || !!n.connection?.saveData;
}

export function siapkanMesin() {
  if (mesin || gagal) return mesin;
  try {
    mesin = new THREE.WebGLRenderer({ antialias: !perangkatLemah() || (window.devicePixelRatio || 1) < 1.5, alpha: true, powerPreference: "high-performance" });
    mesin.outputColorSpace = THREE.LinearSRGBColorSpace;
    mesin.setClearColor(0xffffff, 0);
    // Tanpa kartu grafis, gambarnya dihitung prosesor. Langsung mulai dari yang paling ringan.
    const gl = mesin.getContext(), info = gl.getExtension("WEBGL_debug_renderer_info"), nama = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    tingkat = /swiftshader|llvmpipe|software|basic render/i.test(nama) ? TINGKAT.length - 1 : perangkatLemah() ? 2 : 0;
  } catch { gagal = true; }
  return mesin;
}

export function lukis(kanvas: HTMLCanvasElement, a: Adegan, gambar: () => void) {
  const m = siapkanMesin();
  if (!m) return;
  const w = kanvas.clientWidth, h = kanvas.clientHeight;
  if (!w || !h) return;
  const skala = skalaKini();
  if (w !== L || h !== T || m.getPixelRatio() !== skala) { L = w; T = h; m.setPixelRatio(skala); m.setSize(w, h, false); }
  const pw = m.domElement.width, ph = m.domElement.height;
  if (kanvas.width !== pw || kanvas.height !== ph) { kanvas.width = pw; kanvas.height = ph; }
  // Di HP kanvasnya sedikit lebih tinggi dari halaman, untuk mengisi layar saat bilah alamat tersembunyi. Gambarnya tetap disusun menurut tinggi halaman.
  const halaman = kanvas.parentElement!.clientHeight || h, lebih = h - halaman;
  a.kamera.userData.lebih = lebih / halaman;
  const aspek = w / halaman;
  if (Math.abs(a.kamera.aspect - aspek) > 1e-3) { a.kamera.aspect = aspek; a.ukuran?.(aspek); a.kamera.updateProjectionMatrix(); }
  gambar(); // ukuran layar sudah pasti, baru posisi benda dihitung
  bersama.uSkala.value = skala;
  uLayar.value.set(w, h);
  const kabut = a.scene.fog as THREE.Fog | null;
  bersama.uKabut.value.set(kabut?.near ?? 1e4, kabut?.far ?? 2e4);
  if (lebih > 0) a.kamera.setViewOffset(w, halaman, 0, 0, w, h);
  m.render(a.scene, a.kamera);
  if (lebih > 0) a.kamera.clearViewOffset();
  const x = kanvas.getContext("2d")!;
  x.clearRect(0, 0, pw, ph);
  x.drawImage(m.domElement, 0, 0);
}

/** Menyiapkan program kartu grafis di belakang layar, supaya gambar pertama tidak membuat halaman macet. */
export async function panaskan(a: Adegan) { try { await mesin?.compileAsync(a.scene, a.kamera); } catch { /* akan disiapkan saat digambar */ } }
