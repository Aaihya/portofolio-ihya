import * as THREE from "three";
import { bersama, uLayar } from "./sketsa";

export type Adegan = {
  scene: THREE.Scene;
  kamera: THREE.PerspectiveCamera;
  /** p: posisi scroll 0..1 di bagian itu. t: detik. denyut: hitungan animasi gambar tangan. */
  gambar: (p: number, t: number, dt: number, denyut: number) => void;
  ukuran?: (aspek: number) => void;
};

/* Satu mesin WebGL dipakai bergantian oleh semua bagian,
   hasilnya disalin ke kanvas masing-masing. Lebih ringan daripada satu WebGL per bagian. */
let mesin: THREE.WebGLRenderer | null = null;
let gagal = false;
let L = 0, T = 0, batas = 1.5;

/** Menurunkan ketajaman gambar 3D satu tingkat. Mengembalikan false kalau sudah paling ringan. */
export function ringankan() {
  const kini = Math.min(window.devicePixelRatio || 1, batas);
  if (kini <= 1) return false;
  batas = Math.max(1, kini - 0.25); return true;
}

export function siapkanMesin() {
  if (mesin || gagal) return mesin;
  try {
    mesin = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    mesin.outputColorSpace = THREE.LinearSRGBColorSpace;
    mesin.setClearColor(0xffffff, 0);
  } catch { gagal = true; }
  return mesin;
}

export function lukis(kanvas: HTMLCanvasElement, a: Adegan, gambar: () => void) {
  const m = siapkanMesin();
  if (!m) return;
  const w = kanvas.clientWidth, h = kanvas.clientHeight;
  if (!w || !h) return;
  const skala = Math.min(window.devicePixelRatio || 1, batas);
  if (w !== L || h !== T || m.getPixelRatio() !== skala) { L = w; T = h; m.setPixelRatio(skala); m.setSize(w, h, false); }
  const pw = m.domElement.width, ph = m.domElement.height;
  if (kanvas.width !== pw || kanvas.height !== ph) { kanvas.width = pw; kanvas.height = ph; }
  const aspek = w / h;
  if (Math.abs(a.kamera.aspect - aspek) > 1e-3) { a.kamera.aspect = aspek; a.ukuran?.(aspek); a.kamera.updateProjectionMatrix(); }
  gambar(); // ukuran layar sudah pasti, baru posisi benda dihitung
  bersama.uSkala.value = skala;
  uLayar.value.set(w, h);
  const kabut = a.scene.fog as THREE.Fog | null;
  bersama.uKabut.value.set(kabut?.near ?? 1e4, kabut?.far ?? 2e4);
  m.render(a.scene, a.kamera);
  const x = kanvas.getContext("2d")!;
  x.clearRect(0, 0, pw, ph);
  x.drawImage(m.domElement, 0, 0);
}
