import * as THREE from "three";
import { proyek } from "@/data/isi";
import { bendaUntuk } from "@/lib/teknologi";
import { batu, buatBenda, buatBendera, buatPenunjuk, buatSetip, cemara, pohon, semak } from "./benda";
import type { Adegan } from "./panggung";
import { KERTAS, Sketsa, acak, mulus, type HasilSketsa } from "./sketsa";

/* Setip berjalan di atas buku. Bangunan diwarnai saat ia mendekat,
   dan garis buku di belakangnya terhapus. */

const JEDA = 12;
export const jumlahHenti = proyek.length + 1;

/** Posisi scroll 0..1 menjadi posisi jalan, dengan waktu berhenti di tiap proyek. */
export function henti(p: number) {
  const x = p * (jumlahHenti - 1), i = Math.min(jumlahHenti - 2, Math.floor(x));
  return i + mulus(0.27, 0.73, x - i);
}

export function buatAdeganProyek(): Adegan {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(new THREE.Color(KERTAS), 21, 40);
  const kamera = new THREE.PerspectiveCamera(33, 1, 0.5, 120);
  const titik = Array.from({ length: jumlahHenti }, (_, i) => new THREE.Vector3(Math.sin(i * 1.7) * 1.9, 0, -i * JEDA));
  const awal = new THREE.Vector3(-0.5, 0, 9), akhir = new THREE.Vector3(1, 0, -jumlahHenti * JEDA);
  const jalur = new THREE.CatmullRomCurve3([awal, ...titik, akhir]);
  const di = (s: number, v: THREE.Vector3) => jalur.getPoint((s + 1) / (jumlahHenti + 1), v);

  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vP; varying float vJ; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 m=viewMatrix*w; vJ=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: /* glsl */ `varying vec3 vP; varying float vJ;
      float g(float x,float t){ float w=fwidth(x); float a=abs(fract(x-.5)-.5); return (1.-smoothstep(t*w,(t+1.)*w,a))*(1.-smoothstep(.25,.6,w)); }
      void main(){ vec2 q=vP.xz/1.5; float a=max(g(q.x,.35),g(q.y,.35));
        float m=1.-smoothstep(.03,.03+fwidth(vP.x)*1.4,abs(vP.x+9.6));
        vec3 c=mix(vec3(.70,.80,.94),vec3(.94,.55,.55),m); float o=max(a*.85,m);
        gl_FragColor=vec4(c,o*(1.-smoothstep(20.,38.,vJ))); }`,
  }));
  lantai.renderOrder = -2; scene.add(lantai);

  // Jejak bersih di belakang Setip.
  const R = 480, pita: number[] = [], idx: number[] = [], v = new THREE.Vector3(), w = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i <= R; i++) {
    const u = i / R; jalur.getPoint(u, v); jalur.getTangent(u, w); nn.set(-w.z, 0, w.x).normalize();
    const l = 0.62 + (acak() - 0.5) * 0.22, r = 0.62 + (acak() - 0.5) * 0.22;
    pita.push(v.x + nn.x * l, 0.01, v.z + nn.z * l, v.x - nn.x * r, 0.01, v.z - nn.z * r);
    if (i < R) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pita, 3)); pg.setIndex(idx);
  const jejak = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide, depthWrite: false, fog: false }));
  jejak.renderOrder = -1; jejak.frustumCulled = false; scene.add(jejak);

  type Tempat = { benda: HasilSketsa; bendera: { g: THREE.Group; tiang: HasilSketsa }[]; warna: number };
  const tempat: Tempat[] = titik.map((t, i) => {
    const benda = i === 0 ? buatPenunjuk() : buatBenda(bendaUntuk(proyek[i - 1]));
    const dasar = new THREE.Vector3(t.x - 4.3, 0, t.z - 1.6);
    benda.position.copy(dasar); benda.rotation.y = 0.3; scene.add(benda);
    const bendera = i === 0 ? [] : proyek[i - 1].teknologi.slice(0, 3).map((id, k) => {
      const g = buatBendera(id); g.position.set(dasar.x - 0.6 + k * 1.72, 0, dasar.z + 3.5 + (k % 2) * 0.25); g.rotation.y = 0.16 - k * 0.05; scene.add(g);
      return { g, tiang: g.getObjectByName("tiang") as HasilSketsa };
    });
    return { benda, bendera, warna: 0 };
  });

  // Pepohonan digabung per kelompok supaya ringan.
  const hias: { h: HasilSketsa; z: number }[] = [];
  for (let i = -1; i <= jumlahHenti; i++) {
    const s = new Sketsa();
    for (let k = 0; k < 9; k++) {
      const z = -i * JEDA - acak() * JEDA, kanan = k % 2 === 0;
      const x = kanan ? 7 + acak() * 12 : -11 - acak() * 9;
      s.di(x, 0, z, acak() * 6, 0.75 + acak() * 0.75);
      const j = acak(); if (j < 0.34) pohon(s, acak() > 0.5 ? "#7fcf6f" : "#5cbf7a"); else if (j < 0.55) cemara(s); else if (j < 0.8) semak(s); else batu(s);
    }
    const h = s.bangun(); h.atur.warna = 0; scene.add(h); hias.push({ h, z: -(i + 0.5) * JEDA });
  }

  const setip = buatSetip(); setip.grup.scale.setScalar(0.92); scene.add(setip.grup);
  const pos = new THREE.Vector3(), depan = new THREE.Vector3(), pandang = new THREE.Vector3();
  let sempit = false, lama = -1, laju = 0, arah = Math.PI, jalan = 0;
  return {
    scene, kamera,
    ukuran(a) { sempit = a < 0.9; kamera.fov = sempit ? 49 : 33; },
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
      if (laju < 0.12) tuju = 0.25;
      let beda = ((tuju - arah + Math.PI) % (2 * Math.PI)) - Math.PI; if (beda < -Math.PI) beda += 2 * Math.PI;
      arah += beda * Math.min(1, dt * 8);
      setip.grup.position.copy(pos); setip.grup.rotation.y = arah;
      setip.gerak(jalan, laju, t, laju < 0.12 ? 1 : 0, denyut);
      pg.setDrawRange(0, Math.floor(((s + 1) / (jumlahHenti + 1)) * R) * 6);
      lantai.position.z = pos.z;

      tempat.forEach((q, i) => {
        const d = Math.abs(s - i);
        q.benda.visible = i - s < 2.9 && s - i < 1.6;
        q.warna = i < s ? 1 : mulus(0.75, 0.12, d);
        q.benda.atur.warna = q.warna; if (q.benda.visible) q.benda.segar(denyut + i);
        const naik = mulus(0.6, 0.15, i < s ? 0 : d);
        q.bendera.forEach(({ g, tiang }, k) => { g.visible = q.benda.visible && naik > 0.02; g.scale.setScalar(Math.max(0.001, naik)); g.rotation.z = Math.sin(t * 1.4 + k) * 0.02; if (g.visible) tiang.segar(denyut); });
      });
      hias.forEach(({ h, z }, i) => { h.visible = Math.abs(z - pos.z + 8) < 34; h.atur.warna = mulus(-30, -10, z - pos.z); if (h.visible) h.segar(denyut + i); });

      if (sempit) { kamera.position.set(pos.x - 2.2 + 0.8, 12.5, pos.z + 15); pandang.set(pos.x - 2.2, -2.6, pos.z - 0.6); }
      else { kamera.position.set(pos.x + 1.4, 7.6, pos.z + 13); pandang.set(pos.x + 0.9, 1.1, pos.z - 1.2); }
      kamera.lookAt(pandang);
    },
  };
}
