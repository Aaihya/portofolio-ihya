import * as THREE from "three";
import { keahlian } from "@/data/isi";
import type { Adegan } from "./panggung";
import { TINTA, jepit, mulus } from "./sketsa";

/* Remah penghapus melayang tidak beraturan. Dari satu sudut pandang,
   remah itu membentuk kata. Bisa juga diputar dengan ditarik. */

const JARAK = 12;

export function buatAdeganRemah(font: string, lemah: boolean): Adegan & { putar: (dx: number) => void; siapkan: (napas: () => Promise<void>) => Promise<void> } {
  const N = lemah ? 5000 : window.innerWidth < 700 ? 8000 : 15000;
  const scene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  kamera.position.z = JARAK;
  const M = keahlian.length;
  const geo = new THREE.InstancedBufferGeometry();
  const dasar = new THREE.CapsuleGeometry(0.017, 0.055, 1, 4);
  geo.index = dasar.index; geo.setAttribute("position", dasar.attributes.position); geo.setAttribute("normal", dasar.attributes.normal);
  geo.instanceCount = N;
  const acakan = new Float32Array(N * 4).map(() => Math.random());
  geo.setAttribute("aAcak", new THREE.InstancedBufferAttribute(acakan, 4));
  const dari = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), ke = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  geo.setAttribute("aDari", dari); geo.setAttribute("aKe", ke);
  const bahan = new THREE.ShaderMaterial({
    uniforms: { uM: { value: 0 }, uAcak: { value: 0 }, uT: { value: 0 }, uUkuran: { value: 1 }, uTinta: { value: new THREE.Color("#2f55c8") }, uPink: { value: new THREE.Color("#ee7f98") }, uGelap: { value: new THREE.Color(TINTA) } },
    vertexShader: /* glsl */ `
      attribute vec4 aAcak, aDari, aKe; uniform float uM, uAcak, uT, uUkuran; varying float vJ; varying float vL; varying float vR;
      mat3 rot(vec3 a){ vec3 s=sin(a), c=cos(a); return mat3(c.y*c.z,c.y*s.z,-s.y, s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y, c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y); }
      void main(){
        float m = smoothstep(aAcak.w*.35, .65+aAcak.w*.35, uM);
        vec4 t = mix(aDari, aKe, m); vJ = mix(aDari.w, aKe.w, step(.5,m)); vR = aAcak.y;
        // Kedalaman acak. Posisi disesuaikan supaya dari depan tetap pas di hurufnya.
        float z = (aAcak.x-.5)*6.5; vec3 p = vec3(t.xy*(${JARAK.toFixed(1)}-z)/${JARAK.toFixed(1)}, z);
        vec3 liar = (aAcak.yzx-.5)*vec3(9.,5.5,5.);
        p += (liar*.55 + .35*sin(uT*.8+aAcak.wxy*6.28)) * uAcak;
        p.y += sin(uT*.9+aAcak.z*6.28)*.012;
        mat3 r = rot(aAcak.xyz*6.28 + uAcak*3. + m*4.);
        vec3 v = r*position*uUkuran; vL = (r*normal).y*.5+.5;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p+v,1.);
      }`,
    fragmentShader: `uniform vec3 uTinta,uPink,uGelap; varying float vJ,vL,vR; void main(){ vec3 c = vJ<.5 ? uTinta : (vJ<1.5 ? uPink : uGelap); gl_FragColor=vec4(c*(.74+.34*vL)*(.93+.1*vR),1.); }`,
  });
  const remah = new THREE.Mesh(geo, bahan); remah.frustumCulled = false;
  const poros = new THREE.Group(); poros.add(remah); scene.add(poros);

  // Titik tiap kelompok dihitung saat dibutuhkan, atau lebih awal di waktu senggang lewat siapkan().
  const titik: (Float32Array | undefined)[] = [], besar: number[] = []; // besar = ukuran remah per kelompok, mengikuti tinggi huruf
  let aspek = 0, x: CanvasRenderingContext2D | null = null;
  const susun = (ke: number) => {
    const ada = titik[ke]; if (ada) return ada;
    const k = keahlian[ke], sempit = aspek <= 1, tinggi = 2 * Math.tan((17 * Math.PI) / 180) * JARAK, lebar = tinggi * aspek;
    const CW = sempit ? 760 : 1200, CH = Math.round(CW / Math.max(0.62, aspek)), S = CW / 1400;
    if (!x) x = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    if (x.canvas.width !== CW || x.canvas.height !== CH) { x.canvas.width = CW; x.canvas.height = CH; }
      x.clearRect(0, 0, CW, CH); x.textAlign = "center"; x.textBaseline = "middle";
      // Coba beberapa jumlah baris, pilih susunan yang hurufnya paling besar.
      const jeda = "   ", dasar = 100, bidang = { l: CW * (sempit ? 0.9 : 0.86), t: CH * (sempit ? 0.42 : 0.44) };
      x.font = `800 ${dasar}px ${font}`;
      const lebarKata = k.kata.map((w) => x!.measureText(w).width), lebarJeda = x.measureText(jeda).width;
      let terbaik = { u: 0, baris: [k.kata] };
      for (let maks = Math.max(...lebarKata); maks < 6000; maks *= 1.08) {
        const baris: string[][] = [[]]; let isiBaris = 0, terlebar = 0;
        k.kata.forEach((w, i) => {
          const tambah = lebarKata[i] + (baris[baris.length - 1].length ? lebarJeda : 0);
          if (isiBaris + tambah > maks && isiBaris) { baris.push([w]); isiBaris = lebarKata[i]; } else { baris[baris.length - 1].push(w); isiBaris += tambah; }
          terlebar = Math.max(terlebar, isiBaris);
        });
        const u = Math.min((sempit ? 238 : 172) * S, (bidang.l / terlebar) * dasar, bidang.t / (baris.length * 1.16));
        if (u > terbaik.u * 1.02) terbaik = { u, baris };
      }
      const { u, baris } = terbaik;
      besar[ke] = Math.min(0.95, ((u * lebar) / CW) * (sempit ? 0.95 : 0.66)) * (lemah ? 1.3 : 1);
      x.font = `800 ${u}px ${font}`;
      const y0 = CH * (sempit ? 0.42 : 0.43) - ((baris.length - 1) * u * 1.16) / 2;
      baris.forEach((b, i) => { x!.fillStyle = ["#f00", "#0f0", "#00f"][i % 3]; x!.fillText(b.join(jeda), CW / 2, y0 + i * u * 1.16); });
      const d = x.getImageData(0, 0, CW, CH).data, isi: number[] = [];
      for (let i = 0; i < d.length; i += 4) { // hanya bagian dalam huruf, supaya tepinya tetap terbaca
        const e = Math.max(1, Math.round(u * 0.03)); if (d[i + 3] > 130 && d[i + 3 + e * 4] > 130 && d[i + 3 - e * 4] > 130 && d[i + 3 + e * CW * 4] > 130 && d[i + 3 - e * CW * 4] > 130) isi.push(i / 4);
      }
      const o = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) {
        const j = isi[Math.floor(Math.random() * isi.length)] ?? 0;
        o[i * 4] = ((j % CW + Math.random()) / CW - 0.5) * lebar; o[i * 4 + 1] = (0.5 - (Math.floor(j / CW) + Math.random()) / CH) * tinggi; o[i * 4 + 2] = 0;
        o[i * 4 + 3] = d[j * 4] > 128 ? 0 : d[j * 4 + 1] > 128 ? 1 : 2;
      }
      titik[ke] = o;
      return o;
  };
  let ini = -1, tarik = 0, laju = 0;
  return {
    scene, kamera,
    ukuran(a) { aspek = a; titik.length = 0; ini = -1; },
    async siapkan(napas) { for (let i = 0; i < M; i++) { susun(i); await napas(); } },
    putar(dx) { laju += dx * 0.0011; },
    gambar(p, t, dt) {
      if (!aspek) return;
      const g = jepit(p * M - 0.5, 0, M - 1), i = Math.min(M - 2, Math.floor(g)), f = g - i;
      if (i !== ini) { ini = i; (dari.array as Float32Array).set(susun(i)); (ke.array as Float32Array).set(susun(i + 1)); dari.needsUpdate = ke.needsUpdate = true; }
      const pindah = mulus(0.28, 0.72, f), kacau = Math.sin(pindah * Math.PI), masuk = 1 - mulus(0, 0.35 / M, p);
      bahan.uniforms.uM.value = pindah; bahan.uniforms.uUkuran.value = besar[i] + (besar[i + 1] - besar[i]) * pindah; bahan.uniforms.uAcak.value = Math.max(kacau, masuk); bahan.uniforms.uT.value = t;
      tarik += laju; laju *= Math.exp(-dt * 7); tarik *= Math.exp(-dt * 1.5); // kembali ke sudut yang terbaca
      poros.rotation.y = kacau * 1.1 * (i % 2 ? -1 : 1) + masuk * 1.3 + tarik + Math.sin(t * 0.6) * 0.02;
      poros.rotation.x = kacau * 0.25;
    },
  };
}
