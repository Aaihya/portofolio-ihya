import * as THREE from "three";
import { lembar } from "@/data/isi";
import type { Adegan } from "./panggung";
import { KERTAS, TINTA, campur, jepit, mulus } from "./sketsa";

/* Pesawat kertas terbang masuk, lalu lipatannya dibuka satu per satu
   sampai jadi lembar catatan. Lipatannya dihitung seperti melipat kertas sungguhan. */

const P = 2.1, T = 2.97, SAYAP = 0.26;

function gambarLembar(font: string) {
  const c = document.createElement("canvas"), k = window.innerWidth < 700 ? 0.7 : 1; c.width = 1050 * k; c.height = 1485 * k; // di HP cukup lebih kecil
  const x = c.getContext("2d")!; x.scale(k, k);
  x.fillStyle = KERTAS; x.fillRect(0, 0, 1050, 1485);
  x.strokeStyle = "#c3d6ef"; x.lineWidth = 2;
  for (let y = 190; y < 1460; y += 74) { x.beginPath(); x.moveTo(0, y); x.lineTo(1050, y); x.stroke(); }
  x.strokeStyle = "#f09a9a"; x.lineWidth = 3; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 1485); x.stroke();
  x.fillStyle = TINTA; x.font = `800 92px ${font}`; x.fillText(lembar.judul, 164, 172);
  x.strokeStyle = "#f59ab0"; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(168, 204); x.quadraticCurveTo(480, 188, 800, 206); x.stroke();
  x.font = `500 45px ${font}`;
  lembar.baris.forEach((b, i) => {
    let px = 168; const y = 326 + i * 74;
    b.split(/(~~.+?~~|==.+?==)/).filter(Boolean).forEach((k) => {
      const jenis = k.startsWith("~~") ? "coret" : k.startsWith("==") ? "stabilo" : "";
      const teks = jenis ? k.slice(2, -2) : k, l = x.measureText(teks).width;
      if (jenis === "stabilo") { x.fillStyle = "#ffe27a"; x.beginPath(); x.moveTo(px - 8, y - 38); x.lineTo(px + l + 10, y - 43); x.lineTo(px + l + 6, y + 12); x.lineTo(px - 4, y + 15); x.fill(); }
      x.fillStyle = jenis === "coret" ? "#8c93b0" : TINTA; x.fillText(teks, px, y);
      if (jenis === "coret") { x.strokeStyle = "#2f55c8"; x.lineWidth = 5; x.beginPath(); x.moveTo(px - 8, y - 12); x.lineTo(px + l + 8, y - 22); x.moveTo(px - 4, y - 24); x.lineTo(px + l + 4, y - 8); x.stroke(); }
      px += l;
    });
  });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
  return t;
}

const lipat = (v: THREE.Vector3, sudutGaris: number, th: number) => {
  // Garis lipat lewat puncak kertas. Titik di sisi luar diputar mengelilingi garis itu.
  const dx = Math.sin(sudutGaris), dy = -Math.cos(sudutGaris);
  const y0 = v.y - T / 2, luar = v.x * -dy + y0 * dx; // jarak bertanda dari garis
  if (luar <= 0 || th === 0) return;
  const sejajar = v.x * dx + y0 * dy;
  const a = luar * Math.cos(th) - v.z * Math.sin(th), z = luar * Math.sin(th) + v.z * Math.cos(th);
  v.set(dx * sejajar - dy * a, dy * sejajar + dx * a + T / 2, z);
};

/** Memotong kertas tepat di garis lipatnya, jadi tepi lipatan selalu lurus. */
function potongKertas() {
  const V = (x: number, y: number) => new THREE.Vector3(x, y, 0);
  let seg = [[V(0, T / 2), V(0, -T / 2), V(P / 2, -T / 2)], [V(0, T / 2), V(P / 2, -T / 2), V(P / 2, T / 2)]];
  const luar = (v: THREE.Vector3, sudut: number) => v.x * Math.cos(sudut) + (v.y - T / 2) * Math.sin(sudut);
  const datar = (v: THREE.Vector3) => { const q = v.clone(); lipat(q, Math.PI / 4, Math.PI); lipat(q, Math.PI / 8, Math.PI); return q; };
  const satu = (v: THREE.Vector3) => { const q = v.clone(); lipat(q, Math.PI / 4, Math.PI); return q; };
  for (const nilai of [(v: THREE.Vector3) => luar(v, Math.PI / 4), (v: THREE.Vector3) => luar(satu(v), Math.PI / 8), (v: THREE.Vector3) => datar(v).x - SAYAP]) {
    const baru: THREE.Vector3[][] = [];
    for (const t of seg) for (const tanda of [1, -1]) {
      const poli: THREE.Vector3[] = [];
      t.forEach((a, i) => {
        const b = t[(i + 1) % 3], fa = nilai(a) * tanda, fb = nilai(b) * tanda;
        if (fa >= -1e-7) poli.push(a);
        if ((fa > 1e-7 && fb < -1e-7) || (fa < -1e-7 && fb > 1e-7)) poli.push(a.clone().lerp(b, fa / (fa - fb)));
      });
      for (let i = 1; i < poli.length - 1; i++) {
        const [a, b, c] = [poli[0], poli[i], poli[i + 1]];
        if (Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) > 1e-6) baru.push([a, b, c]);
      }
    }
    seg = baru;
  }
  const pos: number[] = [], uv: number[] = [];
  const isi = (v: THREE.Vector3, k: number) => { pos.push(v.x * k || k * 1e-7, v.y, 0); uv.push((v.x * k) / P + 0.5, v.y / T + 0.5); };
  for (const [a, b, c] of seg) { isi(a, 1); isi(b, 1); isi(c, 1); isi(a, -1); isi(c, -1); isi(b, -1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/** taruhTombol: posisi tombol unduh CV di layar, tepat di bawah tulisan pada kertas. */
export function buatAdeganPesawat(font: string, taruhTombol: (x: number, y: number, putar: number, tampak: boolean) => void): Adegan {
  const scene = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  kamera.position.set(0, 0, 8);

  const geo = potongKertas();
  const asal = (geo.attributes.position.array as Float32Array).slice();
  const bahan = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTeks: { value: gambarLembar(font) }, uLipat: { value: 0 }, uHapus: { value: 0 } },
    vertexShader: `varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(position,1.); vP=m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTeks; uniform float uLipat, uHapus; varying vec2 vU; varying vec3 vP;
      float segmen(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
      void main(){
        vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
        float l = dot(n, normalize(vec3(-.4,.75,.6)));
        vec3 c = gl_FrontFacing ? texture2D(uTeks, vU).rgb : vec3(.965,.968,.985);
        float redup = mix(1., .8+.2*smoothstep(-.1,.9,l), uLipat);
        // Bekas lipatan tetap terlihat setelah kertas terbuka.
        vec2 q = vec2(abs(vU.x-.5)*${P.toFixed(2)}, (1.-vU.y)*${T.toFixed(2)});
        float k = min(segmen(q,vec2(0.),vec2(1.05,1.05)), min(segmen(q,vec2(0.),vec2(1.05,2.535)), q.x));
        c -= .075*(1.-smoothstep(.0,.014,k));
        vec2 tepi = min(vU,1.-vU)*vec2(${P.toFixed(2)},${T.toFixed(2)});
        float g = 1.-smoothstep(.006,.014,min(tepi.x,tepi.y));
        // Tulisannya dihapus menyilang, menyisakan kertas polos untuk halaman berikutnya.
        float tepiHapus = vU.x*.35 + (1.-vU.y)*.65 + sin(vU.x*38.)*.018 + sin(vU.y*61.)*.012;
        c = mix(c, vec3(1.,.992,.976), smoothstep(tepiHapus-.012, tepiHapus+.012, uHapus*1.1-.05));
        c = mix(c*redup, vec3(.137,.16,.29), g);
        gl_FragColor = vec4(c,1.);
      }`,
  });
  const kertas = new THREE.Mesh(geo, bahan);
  const bayang = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uA: { value: 1 } },
    vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uA; varying vec2 vU; void main(){ vec2 q=abs(vU-.5)*2.; float m=1.-smoothstep(.72,1.,max(q.x,q.y));
      float a=abs(fract((gl_FragCoord.x+gl_FragCoord.y)/9.)-.5), b=abs(fract((gl_FragCoord.x-gl_FragCoord.y)/10.)-.5);
      float g=max(1.-smoothstep(.08,.2,a),(1.-smoothstep(.08,.2,b))*.7); gl_FragColor=vec4(.137,.16,.29,g*m*uA*.34); }`,
  }));
  scene.add(bayang, kertas);

  let terakhir = "";
  const bentuk = (f1: number, f2: number, badan: number) => {
    const k = `${f1.toFixed(4)}|${f2.toFixed(4)}|${badan.toFixed(4)}`;
    if (k === terakhir) return; terakhir = k;
    const a = geo.attributes.position.array as Float32Array, v = new THREE.Vector3();
    const M = Math.PI * 0.985, b = badan * 1.4, s = badan * 1.48, c0 = SAYAP;
    for (let i = 0; i < a.length; i += 3) {
      const kiri = asal[i] < 0 ? -1 : 1;
      v.set(Math.abs(asal[i]), asal[i + 1], 0);
      lipat(v, Math.PI / 4, f1 * M); lipat(v, Math.PI / 8, f2 * M);
      if (v.x > c0) { const d = v.x - c0, z = v.z; v.x = c0 + d * Math.cos(s) - z * Math.sin(s); v.z = d * Math.sin(s) + z * Math.cos(s); }
      const x = v.x, z = v.z;
      a[i] = (x * Math.cos(b) + z * Math.sin(b)) * kiri; a[i + 1] = v.y; a[i + 2] = z * Math.cos(b) - x * Math.sin(b);
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeBoundingSphere();
  };

  let sempit = false, tinggiLayar = 1;
  const jalur = new THREE.CatmullRomCurve3([]);
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4(), maju = new THREE.Vector3(), atas = new THREE.Vector3(), samping = new THREE.Vector3(), pos = new THREE.Vector3(), rumah = new THREE.Vector3();
  const ukuran = (aspek: number) => {
    sempit = aspek <= 1; tinggiLayar = window.innerWidth / aspek;
    kamera.position.z = sempit ? 7.6 : 6.4;
    const lebar = Math.tan((16 * Math.PI) / 180) * kamera.position.z * aspek;
    rumah.set(sempit ? 0 : lebar * 0.36, sempit ? -0.42 : 0, 0);
    kertas.userData.s = sempit ? Math.min(1, (lebar * 1.72) / P) : 1.06;
    jalur.points = [new THREE.Vector3(-lebar * 1.6, 1.5, -3), new THREE.Vector3(-lebar * 0.4, 0.7, -0.5), new THREE.Vector3(lebar * 0.75, -0.7, 0.4), new THREE.Vector3(lebar * 0.5, 1, -1), rumah.clone()];
  };
  return {
    scene, kamera, ukuran,
    gambar(asli, t) {
      const p = Math.min(1, asli / 0.74), hapus = mulus(0.74, 0.86, asli), masuk = mulus(0.83, 0.97, asli); // masuk = kertas memenuhi layar
      const terbang = jepit(p / 0.42), badan = 1 - mulus(0.4, 0.54, p), f2 = 1 - mulus(0.52, 0.64, p), f1 = 1 - mulus(0.62, 0.76, p);
      bentuk(f1, f2, badan);
      const e = terbang * terbang * (3 - 2 * terbang);
      jalur.getPoint(e, pos); jalur.getTangent(Math.min(0.92, e), maju);
      samping.crossVectors(maju, atas.set(0, 1, 0.55)).normalize(); atas.crossVectors(samping, maju).normalize();
      m.makeBasis(samping, maju, atas); q1.setFromRotationMatrix(m);
      q1.multiply(q2.setFromAxisAngle(maju.set(0, 1, 0), Math.sin(p * 22) * 0.35));
      const buka = mulus(0.36, 0.66, p);
      q2.setFromEuler(new THREE.Euler(-0.04 + Math.sin(t * 0.7) * 0.012, -0.1 + Math.sin(t * 0.5) * 0.02, -0.045));
      kertas.quaternion.slerpQuaternions(q1, q2, buka);
      kertas.position.copy(pos); kertas.position.y += Math.sin(t * 1.6) * 0.03;
      kertas.scale.setScalar(campur(0.62, kertas.userData.s ?? 1, buka));
      bahan.uniforms.uLipat.value = campur(1, 0.25, mulus(0.6, 0.8, p)) * (1 - masuk);
      bahan.uniforms.uHapus.value = hapus;
      if (masuk > 0) {
        const penuh = Math.max((2 * Math.tan((16 * Math.PI) / 180) * kamera.position.z * kamera.aspect) / P, (2 * Math.tan((16 * Math.PI) / 180) * kamera.position.z) / T) * (1.12 + 2 * (kamera.userData.lebih ?? 0));
        kertas.position.lerp(maju.set(0, 0, 0), masuk);
        kertas.quaternion.slerp(q2.identity(), masuk);
        kertas.scale.setScalar(campur(kertas.scale.x, penuh, masuk * masuk));
      }
      bayang.position.set(pos.x + 0.22, pos.y - 0.24, -1.3); bayang.rotation.z = -0.045;
      bayang.scale.set(campur(1, P * 1.35, buka), campur(1.3, T * 1.25, buka), 1); bayang.material.uniforms.uA.value = (0.35 + 0.65 * buka) * (1 - masuk);
      // Titik kiri dan kanan baris kosong di bawah tulisan, dari ukuran kertas 1050 x 1485.
      const tampak = asli > 0.55 && asli < 0.75;
      if (tampak) {
        kertas.updateMatrixWorld(); kamera.updateMatrixWorld();
        const kelayar = (px: number, py: number) => { maju.set((px / 1050 - 0.5) * P, (0.5 - py / 1485) * T, 0).applyMatrix4(kertas.matrixWorld).project(kamera); return [(maju.x * 0.5 + 0.5) * window.innerWidth, (0.5 - maju.y * 0.5) * tinggiLayar]; };
        const [x0, y0] = kelayar(166, 1034), [x1, y1] = kelayar(800, 1034);
        taruhTombol(x0, y0, Math.atan2(y1 - y0, x1 - x0), true);
      } else taruhTombol(0, 0, 0, false);
    },
  };
}
