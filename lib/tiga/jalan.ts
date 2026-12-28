import * as THREE from "three";
import { bersama } from "./sketsa";

/* Jalan dan petak bangunan yang digambar di lantai buku.
   Semua bentuk digambar dua kali: tepi tinta dulu, lalu isinya. Karena isi menutupi tepi,
   jalan, cabang, dan petak menyatu jadi satu garis luar tanpa sambungan. */

const vertex = /* glsl */ `attribute vec2 aU; varying vec2 vU; varying vec3 vP; varying float vJ;
  void main(){ vU=aU; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 m=viewMatrix*w; vJ=-m.z; gl_Position=projectionMatrix*m; }`;
const fragment = /* glsl */ `
  uniform float uTepi, uS, uJadi, uLebar, uGaris; uniform vec3 uCat, uKertas, uTinta; uniform vec2 uKabut;
  varying vec2 vU; varying vec3 vP; varying float vJ;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.55); }
  float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){
    float d = abs(vU.x)*uLebar;                                 // jarak dari tengah, satuan dunia
    float batas = uLebar/1.14 + (ns(vP.xz*.8)-.5)*.34 + (ns(vP.xz*3.1)-.5)*.07;
    if(uTepi<.5) batas -= .055 + .06*ns(vP.xz*1.7+9.);          // tebal garis tinta berubah-ubah
    float aa = fwidth(d)*.9 + .004;
    float a = 1.-smoothstep(batas-aa, batas+aa, d);
    vec3 c = uTinta;
    if(uTepi<.5){
      float n = ns(vP.xz*2.3)*.9;
      float cat = uS>-90. ? smoothstep(-.12,.12, uS + n - .3 - vU.y) : smoothstep(n-.04,n+.04,uJadi*1.06-.05);
      float serat = .95+.08*ns(vP.xz*17.);
      c = mix(uKertas, uCat*serat, cat);
      // Sisi jalan sedikit lebih gelap, dan garis putus-putus di tengah.
      c = mix(c, uCat*.86, cat*smoothstep(batas-.34,batas-.02,d)*.6*step(.42,fract((vP.x+vP.z)*1.9)));
      float putus = smoothstep(.0,.05,fract(vU.y/1.7)-.06)*(1.-smoothstep(.5,.55,fract(vU.y/1.7)));
      c = mix(c, mix(vec3(.74,.78,.87), vec3(1.), cat), uGaris*putus*(1.-smoothstep(.055,.055+aa,d+(ns(vP.xz*4.)-.5)*.03)));
    }
    gl_FragColor = vec4(c, a*(1.-smoothstep(uKabut.x-3., uKabut.y-6., vJ)));
  }`;

export type Bentuk = { grup: THREE.Group; cat: (n: number) => void };

function pasang(geo: THREE.BufferGeometry, lebar: number, warna: string, o: { jalan?: boolean; urut?: number } = {}): Bentuk {
  const grup = new THREE.Group(), uS = { value: o.jalan ? 0 : -99 }, uJadi = { value: 0 };
  for (const tepi of [1, 0]) {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTepi: { value: tepi }, uS, uJadi, uLebar: { value: lebar * 1.14 }, uGaris: { value: o.jalan ? 1 : 0 }, uCat: { value: new THREE.Color(warna) }, uKertas: bersama.uKertas, uTinta: bersama.uTinta, uKabut: bersama.uKabut },
    }));
    m.renderOrder = (tepi ? -20 : -12) + (o.urut ?? 0); m.frustumCulled = false; grup.add(m);
  }
  return { grup, cat: (n) => { if (o.jalan) uS.value = n; else uJadi.value = n; } };
}

/** Pita mengikuti kurva. `ukur` mengubah posisi kurva (0..1) menjadi jarak tempuh. */
export function buatJalan(kurva: THREE.Curve<THREE.Vector3>, lebar: number, warna: string, ruas: number) {
  const pos: number[] = [], u: number[] = [], idx: number[] = [], jarak: number[] = [0];
  const v = new THREE.Vector3(), l = new THREE.Vector3(), t = new THREE.Vector3(), w = lebar * 1.14;
  for (let i = 0; i <= ruas; i++) {
    kurva.getPoint(i / ruas, v); kurva.getTangent(i / ruas, t);
    if (i) jarak.push(jarak[i - 1] + v.distanceTo(l)); l.copy(v);
    const n = Math.hypot(t.x, t.z) || 1, nx = -t.z / n, nz = t.x / n;
    pos.push(v.x + nx * w, 0.012, v.z + nz * w, v.x - nx * w, 0.012, v.z - nz * w); u.push(1, jarak[i], -1, jarak[i]);
    if (i < ruas) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx);
  const tempuh = (x: number) => { const a = Math.min(ruas - 1e-4, Math.max(0, x * ruas)), i = Math.floor(a); return jarak[i] + (jarak[i + 1] - jarak[i]) * (a - i); };
  return { ...pasang(g, lebar, warna, { jalan: true, urut: 2 }), tempuh };
}

/** Jalan setapak pendek dari jalan utama ke petak. */
export const buatCabang = (a: THREE.Vector3, b: THREE.Vector3, lebar: number, warna: string) => {
  const k = new THREE.LineCurve3(a, b), g = buatJalanGeo(k, lebar);
  return pasang(g, lebar, warna, { urut: 1 });
};
function buatJalanGeo(k: THREE.LineCurve3, lebar: number) {
  const pos: number[] = [], u: number[] = [], idx: number[] = [], v = new THREE.Vector3(), t = k.getTangent(0), w = lebar * 1.14;
  for (let i = 0; i <= 10; i++) { k.getPoint(i / 10, v); pos.push(v.x - t.z * w, 0.011, v.z + t.x * w, v.x + t.z * w, 0.011, v.z - t.x * w); u.push(1, i, -1, i); if (i < 10) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); return g;
}

/** Petak lonjong tempat bangunan berdiri. */
export function buatPetak(x: number, z: number, rx: number, rz: number, warna: string) {
  const n = 56, pos = [x, 0.01, z], u = [0, 0], idx: number[] = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; pos.push(x + Math.cos(a) * rx * 1.14, 0.01, z + Math.sin(a) * rz * 1.14); u.push(1, 0); if (i < n) idx.push(0, i + 2, i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx);
  return pasang(g, (rx + rz) / 2, warna, { urut: 0 });
}
