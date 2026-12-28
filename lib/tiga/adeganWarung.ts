import * as THREE from "three";
import type { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import type { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { buatWarung } from "./benda";
import type { Adegan } from "./panggung";
import { campur, mulus } from "./sketsa";

export function buatAdeganWarung(): Adegan {
  const scene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const w = buatWarung();
  scene.add(w);
  const bantu = w.getObjectByName("bantu") as LineSegments2;
  let jauh = 15, geserX = 0, geserY = 0;
  return {
    scene, kamera,
    ukuran(a) {
      const sempit = a < 0.9;
      jauh = sempit ? 24 : 15.5; geserX = sempit ? 0 : -2.7 * Math.min(1.25, a / 1.78); geserY = sempit ? 2.3 : 0.25;
    },
    gambar(p, t, _dt, denyut) {
      const a = w.atur;
      a.garis = mulus(0.16, 0.42, p); a.isi = p > 0.2; a.tebal = 2.6 * mulus(0.4, 0.52, p);
      a.arsir = mulus(0.46, 0.6, p); a.warna = mulus(0.7, 0.93, p);
      w.segar(denyut);
      const muncul = mulus(0, 0.2, p), hapus = mulus(0.3, 0.46, p);
      bantu.visible = hapus < 1;
      bantu.geometry.instanceCount = Math.max(1, Math.floor(bantu.userData.jumlah * campur(0.06, 1, muncul) * (1 - hapus)));
      (bantu.material as LineMaterial).opacity = 0.6;
      const s = -0.75 + p * 1.5;
      kamera.position.set(Math.sin(s) * jauh, 5.2 + Math.sin(t * 0.5) * 0.05, Math.cos(s) * jauh);
      kamera.lookAt(0, 0.9, 0);
      kamera.translateX(geserX); kamera.translateY(-geserY * 0.6);
    },
  };
}
