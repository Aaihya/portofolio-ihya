import * as THREE from "three";
import { proyek } from "@/data/isi";
import { bendaUntuk } from "@/lib/teknologi";
import { batu, buatBenda, buatBendera, buatPenunjuk, buatSetip, cemara, pohon, semak } from "./benda";
import type { Adegan } from "./panggung";
import { KERTAS, Sketsa, acak, campur, jepit, mulus, type HasilSketsa } from "./sketsa";

/* Setip berjalan di atas buku. Bangunan berselang-seling di kiri dan kanan jalan,
   dan dirakit bagian demi bagian saat ia mendekat. */

const JEDA = 14;
export const jumlahHenti = proyek.length + 1;
const sisi = (i: number) => (i % 2 === 0 ? -1 : 1); // -1 = kiri, 1 = kanan

/** Posisi scroll 0..1 menjadi posisi jalan, dengan waktu berhenti di tiap proyek. */
export function henti(p: number) {
  const x = p * (jumlahHenti - 1), i = Math.min(jumlahHenti - 2, Math.floor(x));
  return i + mulus(0.27, 0.73, x - i);
}

export function buatAdeganProyek(taruhBalon: (x: number, y: number) => void, batasBawah: (i: number) => number): Adegan {
  const scene = new THREE.Scene();
  const kabut = new THREE.Fog(new THREE.Color(KERTAS), 21, 40);
  scene.fog = kabut;
  const kamera = new THREE.PerspectiveCamera(33, 1, 0.5, 140);
  const titik = Array.from({ length: jumlahHenti }, (_, i) => new THREE.Vector3(-sisi(i) * 0.9, 0, -i * JEDA));
  const awal = new THREE.Vector3(-0.5, 0, 9), akhir = new THREE.Vector3(1, 0, -jumlahHenti * JEDA);
  const jalur = new THREE.CatmullRomCurve3([awal, ...titik, akhir]);
  const di = (s: number, v: THREE.Vector3) => jalur.getPoint((s + 1) / (jumlahHenti + 1), v);

  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(180, 180).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uJauh: { value: 20 } },
    vertexShader: `varying vec3 vP; varying float vJ; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 m=viewMatrix*w; vJ=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: /* glsl */ `varying vec3 vP; varying float vJ; uniform float uJauh;
      float g(float x,float t){ float w=fwidth(x); float a=abs(fract(x-.5)-.5); return (1.-smoothstep(t*w,(t+1.)*w,a))*(1.-smoothstep(.25,.6,w)); }
      void main(){ vec2 q=vP.xz/1.5; float a=max(g(q.x,.35),g(q.y,.35));
        float m=1.-smoothstep(.03,.03+fwidth(vP.x)*1.4,abs(vP.x+9.6));
        vec3 c=mix(vec3(.70,.80,.94),vec3(.94,.55,.55),m); float o=max(a*.85,m);
        gl_FragColor=vec4(c,o*(1.-smoothstep(uJauh,uJauh+18.,vJ))); }`,
  }));
  lantai.renderOrder = -2; scene.add(lantai);

  // Jejak bersih di belakang Setip.
  const R = 520, pita: number[] = [], idx: number[] = [], v = new THREE.Vector3(), w = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i <= R; i++) {
    const u = i / R; jalur.getPoint(u, v); jalur.getTangent(u, w); nn.set(-w.z, 0, w.x).normalize();
    const l = 0.62 + (acak() - 0.5) * 0.22, r = 0.62 + (acak() - 0.5) * 0.22;
    pita.push(v.x + nn.x * l, 0.01, v.z + nn.z * l, v.x - nn.x * r, 0.01, v.z - nn.z * r);
    if (i < R) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pita, 3)); pg.setIndex(idx);
  const jejak = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide, depthWrite: false, fog: false }));
  jejak.renderOrder = -1; jejak.frustumCulled = false; scene.add(jejak);

  type Tempat = { benda: HasilSketsa; papan: { g: THREE.Group; tiang: HasilSketsa }[]; jadi: number; sudut: THREE.Vector3[] };
  const tempat: Tempat[] = titik.map((t, i) => {
    const k0 = sisi(i);
    const benda = i === 0 ? buatPenunjuk() : buatBenda(bendaUntuk(proyek[i - 1]));
    benda.position.set(t.x + k0 * 4.5, 0, t.z - 1.4); benda.rotation.y = -k0 * 0.3;
    benda.atur.bangun = 0; benda.atur.bantu = 0; scene.add(benda); benda.updateMatrixWorld();
    const tek = i === 0 ? [] : proyek[i - 1].teknologi.slice(0, 3);
    const papan = tek.map((id, k) => {
      const g = buatBendera(id), urut = k0 < 0 ? k : tek.length - 1 - k;
      g.position.set(benda.position.x + k0 * (1.5 - urut * 1.72), 0, benda.position.z + 3.3 + (k % 2) * 0.25); g.rotation.y = -k0 * 0.12; scene.add(g);
      return { g, tiang: g.getObjectByName("tiang") as HasilSketsa };
    });
    // Titik-titik terluar yang harus masuk layar saat berhenti.
    const sudut: THREE.Vector3[] = [], b = benda.userData.kotak as THREE.Box3;
    for (const x of [b.min.x, b.max.x]) for (const y of [0, b.max.y]) for (const z of [b.min.z, b.max.z]) sudut.push(new THREE.Vector3(x, y, z).applyMatrix4(benda.matrixWorld));
    for (const { g } of papan) for (const x of [-0.85, 0.85]) for (const y of [0, 2.15]) sudut.push(new THREE.Vector3(g.position.x + x, y, g.position.z));
    for (const x of [-0.8, 0.8]) for (const y of [0, 2.5]) sudut.push(new THREE.Vector3(t.x + x, y, t.z));
    return { benda, papan, jadi: 0, sudut };
  });

  // Pepohonan digabung per kelompok supaya ringan. Jalan dan tempat bangunan dibiarkan kosong.
  const hias: { h: HasilSketsa; z: number; jadi: number }[] = [];
  for (let i = -1; i <= jumlahHenti; i++) {
    const s = new Sketsa();
    for (let k = 0; k < 10; k++) {
      const arah = k % 2 ? 1 : -1, dekat = k < 5, z = -i * JEDA - (dekat ? JEDA * (0.42 + acak() * 0.16) : acak() * JEDA);
      s.di(arah * (dekat ? 5 + acak() * 5.5 : 11 + acak() * 10), 0, z, acak() * 6, dekat ? 0.7 + acak() * 0.3 : 0.8 + acak() * 0.8);
      const j = acak(); if (dekat) (j < 0.3 ? semak : j < 0.5 ? batu : j < 0.8 ? cemara : pohon)(s); else if (j < 0.42) pohon(s, acak() > 0.5 ? "#7fcf6f" : "#5cbf7a"); else if (j < 0.75) cemara(s); else if (j < 0.9) semak(s); else batu(s);
    }
    const h = s.bangun({ rakit: true }); h.atur.bangun = 0; scene.add(h); hias.push({ h, z: -(i + 0.5) * JEDA, jadi: 0 });
  }

  const setip = buatSetip(); setip.grup.scale.setScalar(0.92); scene.add(setip.grup);

  /* Kamera dihitung supaya bangunan, papan logo, dan Setip utuh di ruang kosong samping kartu. */
  let miring = 0.62;
  const bidik = (sasaran: THREE.Vector3, jarak: number) => {
    kamera.position.set(sasaran.x, sasaran.y + Math.sin(miring) * jarak, sasaran.z + Math.cos(miring) * jarak);
    kamera.lookAt(sasaran); kamera.updateMatrixWorld();
  };
  let bingkai: { geser: THREE.Vector3; jarak: number }[] = [];
  const hitungBingkai = (aspek: number) => {
    const sempit = aspek < 0.9, tan = Math.tan((kamera.fov * Math.PI) / 360);
    bingkai = tempat.map((q, i) => {
      const [x0, x1, y0, y1] = sempit ? [-0.92, 0.92, batasBawah(i), 0.74] : sisi(i) < 0 ? [-0.88, 0.2, -0.7, 0.76] : [-0.14, 0.94, -0.7, 0.76];
      const sasaran = titik[i].clone(); let jarak = 18;
      for (let n = 0; n < 24; n++) {
        bidik(sasaran, jarak);
        let a = 9, b = -9, c = 9, d = -9;
        for (const s of q.sudut) { v.copy(s).project(kamera); a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); d = Math.max(d, v.y); }
        jarak = jepit(jarak * campur(1, Math.max((b - a) / (x1 - x0), (d - c) / (y1 - y0)), 0.7), 10, 60);
        const gx = ((a + b) / 2 - (x0 + x1) / 2) * tan * aspek * jarak, gy = ((c + d) / 2 - (y0 + y1) / 2) * tan * jarak;
        sasaran.x += gx; sasaran.y += gy * Math.cos(miring); sasaran.z -= gy * Math.sin(miring);
      }
      return { geser: sasaran.sub(titik[i]), jarak };
    });
  };

  const pos = new THREE.Vector3(), depan = new THREE.Vector3(), pandang = new THREE.Vector3();
  let lama = -1, laju = 0, arah = Math.PI, jalan = 0;
  // Bergerak menuju sasaran dengan kecepatan tetap, jadi perakitan tetap terlihat walau scroll cepat.
  const menuju = (kini: number, tuju: number, langkah: number) => kini + jepit(tuju - kini, -langkah * 1.6, langkah);
  return {
    scene, kamera,
    ukuran(a) { kamera.fov = a < 0.9 ? 40 : 33; miring = a < 0.9 ? 0.72 : 0.62; kamera.updateProjectionMatrix(); hitungBingkai(a); },
    gambar(p, t, dt, denyut) {
      const s = henti(p);
      if (lama < 0) lama = s;
      const ds = s - lama; lama = s;
      di(s, pos); di(s + 0.02, depan);
      jalan += Math.abs(ds) * JEDA;
      const v0 = Math.min(1, (Math.abs(ds) / Math.max(dt, 0.004)) * JEDA * 0.35);
      laju += (v0 - laju) * Math.min(1, dt * 9);
      // Berjalan menghadap arah jalan, berhenti menghadap pengunjung.
      let tuju = Math.atan2(depan.x - pos.x, depan.z - pos.z) + (ds < 0 ? Math.PI : 0);
      if (laju < 0.12) tuju = -sisi(Math.round(s)) * -0.25;
      let beda = ((tuju - arah + Math.PI) % (2 * Math.PI)) - Math.PI; if (beda < -Math.PI) beda += 2 * Math.PI;
      arah += beda * Math.min(1, dt * 8);
      setip.grup.position.copy(pos); setip.grup.rotation.y = arah;
      setip.gerak(jalan, laju, t, laju < 0.12 ? 1 : 0, denyut);
      pg.setDrawRange(0, Math.floor(((s + 1) / (jumlahHenti + 1)) * R) * 6);
      lantai.position.z = pos.z;

      tempat.forEach((q, i) => {
        const d = i - s; // positif = masih di depan
        const target = d > 0 ? mulus(0.62, 0.04, d) : 1 - mulus(0.72, 0.95, -d);
        q.jadi = t === 0 ? Math.round(target) : menuju(q.jadi, target, dt * 0.5);
        q.benda.atur.bangun = q.jadi; q.benda.atur.bantu = d > 0 ? mulus(0.95, 0.55, d) : 1;
        q.benda.visible = d < 1.4 && d > -1;
        if (q.benda.visible) q.benda.segar(denyut + i);
        q.papan.forEach(({ g, tiang }, k) => {
          const x = jepit((q.jadi - 0.72 - k * 0.07) / 0.13), e = x < 1 ? 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 : 1;
          g.visible = q.benda.visible && x > 0.01; g.scale.setScalar(Math.max(0.001, e)); g.rotation.z = Math.sin(t * 1.4 + k) * 0.015;
          if (g.visible) tiang.segar(denyut);
        });
      });
      hias.forEach((q, i) => {
        const d = pos.z - q.z; // jarak di depan Setip
        q.h.visible = d < 40 && d > -JEDA * 0.9;
        q.jadi = t === 0 ? 1 : menuju(q.jadi, mulus(34, 16, d), dt * 0.8);
        q.h.atur.bangun = q.jadi; if (q.h.visible) q.h.segar(denyut + i);
      });

      const i = Math.min(jumlahHenti - 2, Math.floor(s)), f = s - i, a = bingkai[i], b = bingkai[i + 1];
      const jarak = campur(a.jarak, b.jarak, f) * (1 + 0.32 * Math.sin(f * Math.PI));
      pandang.lerpVectors(a.geser, b.geser, f).add(pos);
      kabut.near = jarak + 8; kabut.far = jarak + 28; lantai.material.uniforms.uJauh.value = jarak + 6;
      bidik(pandang, jarak);
      v.set(pos.x, 2.45, pos.z).project(kamera);
      taruhBalon((v.x * 0.5 + 0.5) * window.innerWidth, (0.5 - v.y * 0.5) * window.innerHeight);
    },
  };
}
