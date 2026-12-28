import * as THREE from "three";
import type { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import type { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { buatWarung } from "./benda";
import type { Adegan } from "./panggung";
import { campur, mulus } from "./sketsa";

/* Setelah warungnya jadi, kamera masuk ke kertas kuning di papan namanya.
   Kertas itu memenuhi layar dan menjadi halaman Perjalanan. */

export function buatAdeganWarung(): Adegan {
  const scene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const w = buatWarung();
  scene.add(w);
  const bantu = w.getObjectByName("bantu") as LineSegments2;
  const TK = 0.86;
  const kertas = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { uLayar: { value: 0 }, uAspek: { value: 1.7 } },
    vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uLayar,uAspek; varying vec2 vU; void main(){ vec2 e=min(vU,1.-vU)*vec2(uAspek,1.); float w=fwidth(vU.y);
      float y=fract(vU.y*9.); float g=1.-smoothstep(.035,.035+w*9.,abs(y-.5)); vec3 c=mix(vec3(1.,.949,.682),vec3(.612,.753,.902),g*(1.-uLayar));
      c=mix(c,vec3(.137,.16,.29),(1.-smoothstep(.018,.018+w*1.5,min(e.x,e.y)))*(1.-uLayar)); gl_FragColor=vec4(c,1.); }`,
  }));
  kertas.position.set(0, 3.24, 0.34); kertas.rotation.z = -0.04; scene.add(kertas);
  const kPos = new THREE.Vector3(), kPutar = new THREE.Quaternion(), tPos = new THREE.Vector3(), tPutar = new THREE.Quaternion();
  let jauh = 15, geserX = 0, geserY = 0;
  return {
    scene, kamera,
    ukuran(a) {
      const sempit = a < 0.9;
      jauh = sempit ? 24 : 15.5; geserX = sempit ? 0 : -2.7 * Math.min(1.25, a / 1.78); geserY = sempit ? 2.3 : 0.25;
      kertas.scale.set(TK * Math.min(a, 1.95), TK, 1); kertas.material.uniforms.uAspek.value = Math.min(a, 1.95);
    },
    gambar(p, t, _dt, denyut, keluar) {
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
      kertas.visible = p > 0.74;
      kertas.scale.y = TK * mulus(0.74, 0.86, p);
      if (keluar > 0) {
        const e = mulus(0.05, 0.9, keluar), d = (TK / 2 / Math.tan((15 * Math.PI) / 180)) * Math.min(1, kamera.aspect / 1.95 < 1 ? 1 : 1.95 / kamera.aspect) * 0.9;
        tPos.copy(kertas.position).add(kPos.set(0, 0, d)); tPutar.setFromAxisAngle(kPos.set(0, 0, 1), kertas.rotation.z * (1 - e));
        kPos.copy(kamera.position); kPutar.copy(kamera.quaternion);
        kamera.position.lerpVectors(kPos, tPos, e); const lurus = mulus(0, 0.72, e); // geser ke depan kertasnya lebih dulu, lalu maju lurus
        kamera.position.x = campur(kPos.x, tPos.x, lurus); kamera.position.y = campur(kPos.y, tPos.y, lurus);
        // Kertasnya dibawa ke tengah layar dulu, baru didekati sampai lurus.
        kamera.lookAt(kertas.position); kamera.quaternion.slerp(tPutar, mulus(0.7, 0.95, e));
        kPutar.slerp(kamera.quaternion, mulus(0, 0.4, e)); kamera.quaternion.copy(kPutar);
      }
      kertas.material.uniforms.uLayar.value = mulus(0.72, 0.9, keluar);
    },
  };
}
