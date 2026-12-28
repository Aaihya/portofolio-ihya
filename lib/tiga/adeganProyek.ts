import * as THREE from "three";
import { proyek } from "@/data/isi";
import { gaya, type Emosi } from "@/lib/emosi";
import { henti, jumlahHenti } from "@/lib/henti";
import { bendaUntuk } from "@/lib/teknologi";
import { batu, buatBenda, buatBendera, buatPenunjuk, buatSetip, cemara, pohon, semak } from "./benda";
import { buatJalan, buatPetak, type Petak } from "./jalan";
import type { Adegan } from "./panggung";
import { KERTAS, Sketsa, acak, campur, jepit, mulus, type HasilSketsa } from "./sketsa";

/* Setip berjalan di atas buku. Bangunan berselang-seling di kiri dan kanan jalan,
   dan dirakit bagian demi bagian saat ia mendekat. */

const JEDA = 14;
const sisi = (i: number) => (i % 2 === 0 ? -1 : 1); // -1 = kiri, 1 = kanan

type Opsi = {
  /** Kepala Setip di layar, dan tinggi badannya dalam piksel. */
  taruhBalon: (x: number, y: number, tinggi: number) => void;
  batasBawah: (i: number) => number;
  /** Emosi yang sedang tampil dan umurnya dalam detik. */
  emosi: () => { nama: Emosi; umur: number } | null;
  /** Memberi giliran ke browser di sela pekerjaan berat. */
  napas: () => Promise<void>;
  lemah: boolean;
};

export async function buatAdeganProyek({ taruhBalon, batasBawah, emosi, napas, lemah }: Opsi): Promise<Adegan> {
  const scene = new THREE.Scene();
  const kabut = new THREE.Fog(new THREE.Color(KERTAS), 21, 40);
  scene.fog = kabut;
  const kamera = new THREE.PerspectiveCamera(33, 1, 0.5, 140);
  const titik = Array.from({ length: jumlahHenti }, (_, i) => new THREE.Vector3(-sisi(i) * 1.7, 0, -i * JEDA));
  const awal = new THREE.Vector3(-2.5, 0, 14), akhir = new THREE.Vector3(1.5, 0, -jumlahHenti * JEDA);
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
  lantai.renderOrder = -30; scene.add(lantai);

  // Jalan berkelok, cukup dua garis tepi.
  const v = new THREE.Vector3();
  scene.add(buatJalan(jalur, 1.18, 620));

  type Tempat = { benda: HasilSketsa; papan: { g: THREE.Group; tiang: HasilSketsa }[]; lahan: Petak; jadi: number; sudut: THREE.Vector3[] };
  const tempat: Tempat[] = [];
  for (let i = 0; i < titik.length; i++) {
    const t = titik[i]; await napas();
    const k0 = sisi(i);
    const benda = i === 0 ? buatPenunjuk() : buatBenda(bendaUntuk(proyek[i - 1]));
    benda.position.set(t.x + k0 * 5.1, 0, t.z - 1.4); benda.rotation.y = -k0 * 0.3;
    benda.atur.bangun = 0; benda.atur.bantu = 0; scene.add(benda); benda.updateMatrixWorld();
    const tek = i === 0 ? [] : proyek[i - 1].teknologi.slice(0, 3);
    const papan = tek.map((id, k) => {
      const g = buatBendera(id), urut = k0 < 0 ? k : tek.length - 1 - k;
      g.position.set(benda.position.x + k0 * (1.5 - urut * 1.72), 0, benda.position.z + 3.3 + (k % 2) * 0.25); g.rotation.y = -k0 * 0.12; scene.add(g);
      return { g, tiang: g.getObjectByName("tiang") as HasilSketsa };
    });
    const lahan = buatPetak(benda.position.x + k0 * 0.25, benda.position.z + 0.2, 3.15, 2.6, ["#dcefc9", "#d5ebf7", "#fbdde4", "#e6def8"][i % 4]);
    scene.add(lahan.grup);
    // Titik-titik terluar yang harus masuk layar saat berhenti.
    const sudut: THREE.Vector3[] = [], b = benda.userData.kotak as THREE.Box3;
    for (const x of [b.min.x, b.max.x]) for (const y of [0, b.max.y]) for (const z of [b.min.z, b.max.z]) sudut.push(new THREE.Vector3(x, y, z).applyMatrix4(benda.matrixWorld));
    for (const { g } of papan) for (const x of [-0.85, 0.85]) for (const y of [0, 2.15]) sudut.push(new THREE.Vector3(g.position.x + x, y, g.position.z));
    for (const x of [-0.8, 0.8]) for (const y of [0, 2.5]) sudut.push(new THREE.Vector3(t.x + x, y, t.z));
    tempat.push({ benda, papan, lahan, jadi: 0, sudut });
  }

  // Pepohonan digabung per kelompok supaya ringan. Jalan dan tempat bangunan dibiarkan kosong.
  const hias: { h: HasilSketsa; z: number; jadi: number }[] = [];
  for (let i = -1; i <= jumlahHenti; i++) {
    const s = new Sketsa(); await napas();
    for (let k = 0; k < (lemah ? 6 : 10); k++) {
      const arah = k % 2 ? 1 : -1, dekat = k < 5, z = -i * JEDA - (dekat ? JEDA * (0.42 + acak() * 0.16) : acak() * JEDA);
      s.di(arah * (dekat ? 5 + acak() * 5.5 : 11 + acak() * 10), 0, z, acak() * 6, dekat ? 0.7 + acak() * 0.3 : 0.8 + acak() * 0.8);
      const j = acak(); if (dekat) (j < 0.3 ? semak : j < 0.5 ? batu : j < 0.8 ? cemara : pohon)(s); else if (j < 0.42) pohon(s, acak() > 0.5 ? "#7fcf6f" : "#5cbf7a"); else if (j < 0.75) cemara(s); else if (j < 0.9) semak(s); else batu(s);
    }
    const h = s.bangun({ rakit: true }); h.atur.bangun = 0; scene.add(h); hias.push({ h, z: -(i + 0.5) * JEDA, jadi: 0 });
  }

  const setip = buatSetip(); setip.grup.scale.setScalar(0.92); scene.add(setip.grup);

  /* Kamera dihitung supaya bangunan, papan logo, dan Setip utuh di ruang kosong samping kartu. */
  let miring = 0.62;
  const bidik = (sasaran: THREE.Vector3, jarak: number, sudut = miring) => {
    kamera.position.set(sasaran.x, sasaran.y + Math.sin(sudut) * jarak, sasaran.z + Math.cos(sudut) * jarak);
    kamera.lookAt(sasaran); kamera.updateMatrixWorld();
  };
  let bingkai: { geser: THREE.Vector3; jarak: number }[] = [];
  const hitungBingkai = (aspek: number) => {
    const sempit = aspek <= 1, tan = Math.tan((kamera.fov * Math.PI) / 360);
    bingkai = tempat.map((q, i) => {
      const [x0, x1, y0, y1] = sempit ? [-0.92, 0.92, batasBawah(i), 0.74] : sisi(i) < 0 ? [-0.9, 0.13, -0.7, 0.74] : [-0.1, 0.94, -0.7, 0.74];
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
  let lama = -1, laju = 0, arah = Math.PI, jalan = 0, sampai = 0, jadwal = 0;
  const jalanSantai = new THREE.Vector2(), tujuSantai = new THREE.Vector2(); // jarak Setip dari titik berhentinya saat berkeliling
  // Bergerak menuju sasaran dengan kecepatan tetap, jadi perakitan tetap terlihat walau scroll cepat.
  const menuju = (kini: number, tuju: number, langkah: number) => kini + jepit(tuju - kini, -langkah * 1.6, langkah);
  return {
    scene, kamera,
    ukuran(a) { kamera.fov = a <= 1 ? 40 : 33; miring = a <= 1 ? 0.72 : 0.62; kamera.updateProjectionMatrix(); hitungBingkai(a); },
    gambar(p, t, dt, denyut) {
      const s = henti(p);
      if (lama < 0) lama = s;
      const ds = s - lama; lama = s;
      di(s, pos); di(s + 0.02, depan);
      jalan += Math.abs(ds) * JEDA;
      const v0 = Math.min(1, (Math.abs(ds) / Math.max(dt, 0.004)) * JEDA * 0.35);
      laju += (v0 - laju) * Math.min(1, dt * 9);
      const e = emosi(), g = e ? gaya(e.nama, e.umur) : null;
      // Setelah sampai, Setip berkeliling sendiri di sekitar perhentian.
      if (Math.abs(ds) > 1e-4 || laju > 0.12) { sampai = t; jadwal = t + 2.6; tujuSantai.set(0, 0); }
      else if (t > jadwal && !e) { jadwal = t + 2.4 + Math.random() * 3; tujuSantai.set((Math.random() - 0.5) * 1.1, Math.random() < 0.3 ? 0 : kamera.aspect <= 1 ? -Math.random() * 1.3 : (Math.random() - 0.45) * 2); }
      const sx = tujuSantai.x - jalanSantai.x, sz = tujuSantai.y - jalanSantai.y, sisa = Math.hypot(sx, sz), maju = e ? 0 : Math.min(sisa, dt * (laju > 0.12 ? 3 : 1.05)), santai = maju > 0.004 && laju < 0.12;
      if (maju > 0) { jalanSantai.x += (sx / sisa) * maju; jalanSantai.y += (sz / sisa) * maju; if (santai) jalan += maju; }
      // Berjalan menghadap arah jalan, berhenti menghadap pengunjung.
      let tuju = santai ? Math.atan2(sx, sz) : laju < 0.12 ? sisi(Math.round(s)) * 0.25 : Math.atan2(depan.x - pos.x, depan.z - pos.z) + (ds < 0 ? Math.PI : 0);
      if (e) tuju = 0;
      let beda = ((tuju - arah + Math.PI) % (2 * Math.PI)) - Math.PI; if (beda < -Math.PI) beda += 2 * Math.PI;
      arah += beda * Math.min(1, dt * 8);
      const badan = setip.grup;
      badan.position.set(pos.x + jalanSantai.x + (g?.x ?? 0) * 2.4, (g?.y ?? 0) * 2.4, pos.z + jalanSantai.y);
      badan.rotation.set(0, arah, ((g?.putar ?? 0) * -Math.PI) / 180); badan.scale.set(0.92 * (g?.sx ?? 1), 0.92 * (g?.sy ?? 1), 0.92);
      setip.gerak(jalan, Math.max(laju, santai ? 0.5 : 0), t, !santai && laju < 0.12 && t - sampai < 3.2 && !e ? 1 : 0, denyut, e?.nama ?? (laju > 0.3 ? "senang" : null), g);
      lantai.position.z = pos.z;

      tempat.forEach((q, i) => {
        const d = i - s; // positif = masih di depan
        const target = d > 0 ? mulus(0.62, 0.04, d) : 1 - mulus(0.72, 0.95, -d);
        q.jadi = t === 0 ? Math.round(target) : menuju(q.jadi, target, dt * 0.5);
        q.benda.atur.bangun = q.jadi; q.benda.atur.bantu = d > 0 ? mulus(0.95, 0.55, d) : 1;
        q.benda.visible = d < 1.4 && d > -1; q.lahan.grup.visible = d < 3 && d > -1.4; q.lahan.cat(q.jadi);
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
      const bx = pos.x + jalanSantai.x, bz = pos.z + jalanSantai.y, tinggi = window.innerWidth / kamera.aspect;
      v.set(bx, 0, bz).project(kamera); const kaki = (0.5 - v.y * 0.5) * tinggi;
      v.set(bx, 2.45, bz).project(kamera); const kepala = (0.5 - v.y * 0.5) * tinggi;
      taruhBalon((v.x * 0.5 + 0.5) * window.innerWidth, kepala, kaki - kepala);
    },
  };
}
