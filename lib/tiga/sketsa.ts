import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

/* Membuat benda 3D yang terlihat seperti digambar tangan:
   isi kertas + arsiran, garis tepi goyang, dan warna yang bisa "ditumpahkan". */

THREE.ColorManagement.enabled = false; // warna dipakai persis seperti di CSS

export const TINTA = "#23294a";
export const KERTAS = "#fbfaf6";

export const bersama = {
  uSkala: { value: 1 },
  uKabut: { value: new THREE.Vector2(1000, 2000) },
  uKertas: { value: new THREE.Color(KERTAS) },
  uTinta: { value: new THREE.Color(TINTA) },
};

let benih = 7;
export const acak = () => {
  benih = (benih * 16807) % 2147483647;
  return benih / 2147483647;
};
const geser = (n: number) => (acak() - 0.5) * 2 * n;

const vert = /* glsl */ `
attribute vec3 warna;
varying vec3 vN; varying vec3 vP; varying vec3 vW; varying float vJauh;
void main(){
  vN = normalize(mat3(modelMatrix) * normal);
  vP = position; vW = warna;
  vec4 m = modelViewMatrix * vec4(position,1.);
  vJauh = -m.z;
  gl_Position = projectionMatrix * m;
}`;
const frag = /* glsl */ `
uniform float uWarna, uArsir, uSkala, uTinggi; uniform vec2 uKabut; uniform vec3 uKertas, uTinta;
varying vec3 vN; varying vec3 vP; varying vec3 vW; varying float vJauh;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.99,78.23,37.72))) * 43758.55); }
float ns(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float garis(vec2 p, float a, float jarak, float tebal){
  float d = p.x*cos(a)+p.y*sin(a) + sin((p.x*sin(a)-p.y*cos(a))*.035)*1.3;
  float g = abs(fract(d/jarak)-.5)*jarak;
  return 1.-smoothstep(tebal*.5, tebal*.5+.9, g);
}
void main(){
  float l = dot(normalize(vN), normalize(vec3(-.45,.8,.55)))*.5+.5;
  vec2 p = gl_FragCoord.xy / uSkala;
  float a = garis(p, .75, 6., .9) * step(l,.62) * .55;
  a = max(a, garis(p, -.7, 6.5, .9) * step(l,.34) * .6);
  float batas = ns(vP*1.7)*.35 + clamp(vP.y/uTinggi,0.,1.)*.65;
  float isi = smoothstep(batas-.02, batas+.02, uWarna*1.06-.03);
  float terang = l>.62 ? 1.03 : (l>.34 ? .9 : .78);
  // Warna seperti pensil warna: ada serat kertas yang tersisa.
  float serat = .93 + .07*ns(vec3(p*.5,1.));
  vec3 c = mix(uKertas, vW*terang*serat, isi);
  c = mix(c, mix(uTinta, vW*.42, isi), a*uArsir*mix(1.,.55,isi));
  c = mix(c, uKertas, smoothstep(uKabut.x, uKabut.y, vJauh));
  gl_FragColor = vec4(c,1.);
}`;
const vertTepi = /* glsl */ `
attribute vec3 halus; uniform float uTebal; uniform vec2 uLayar; varying float vJauh;
void main(){
  vec4 m = modelViewMatrix * vec4(position,1.); vJauh=-m.z;
  vec4 c = projectionMatrix * m;
  vec3 n = normalize(normalMatrix * halus);
  vec2 d = normalize(n.xy + vec2(1e-5));
  c.xy += d / uLayar * uTebal * 2. * c.w * min(1., length(n.xy)*1.6);
  c.z += .0004*c.w;
  gl_Position = c;
}`;
const fragTepi = /* glsl */ `
uniform vec3 uTinta,uKertas; uniform vec2 uKabut; varying float vJauh;
void main(){ gl_FragColor = vec4(mix(uTinta,uKertas,smoothstep(uKabut.x,uKabut.y,vJauh)),1.); }`;

export const uLayar = { value: new THREE.Vector2(1280, 720) };

type Atur = { p?: [number, number, number]; r?: [number, number, number]; s?: number | [number, number, number]; tepi?: number };

export type HasilSketsa = THREE.Group & {
  atur: { warna: number; arsir: number; garis: number; tebal: number; isi: boolean };
  segar: (denyut: number) => void;
};

export class Sketsa {
  private pos: number[] = []; private nor: number[] = []; private hal: number[] = []; private war: number[] = [];
  private garis: [number[], number[]] = [[], []];
  private bantu: number[] = [];
  private tinggi = 0.001;
  private induk = new THREE.Matrix4();

  /** Geser titik asal untuk bagian berikutnya. */
  di(x = 0, y = 0, z = 0, ry = 0, s = 1) {
    this.induk.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
    return this;
  }

  tambah(geo: THREE.BufferGeometry, warna: string, a: Atur = {}) {
    const s = a.s ?? 1;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...(a.p ?? [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(a.r ?? [0, 0, 0]))),
      Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s),
    ).premultiply(this.induk);

    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    const P = g.attributes.position, N = g.attributes.normal;
    const rata = new Map<string, THREE.Vector3>();
    const kunci = (i: number) => `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
    for (let i = 0; i < P.count; i++) {
      const k = kunci(i), v = rata.get(k) ?? new THREE.Vector3();
      v.x += N.getX(i); v.y += N.getY(i); v.z += N.getZ(i);
      rata.set(k, v);
    }
    const c = new THREE.Color(warna);
    for (let i = 0; i < P.count; i++) {
      this.pos.push(P.getX(i), P.getY(i), P.getZ(i));
      this.nor.push(N.getX(i), N.getY(i), N.getZ(i));
      const v = rata.get(kunci(i))!;
      this.hal.push(v.x, v.y, v.z);
      this.war.push(c.r, c.g, c.b);
      this.tinggi = Math.max(this.tinggi, P.getY(i));
    }

    const E = new THREE.EdgesGeometry(geo, a.tepi ?? 32).applyMatrix4(m).attributes.position;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3();
    for (let i = 0; i < E.count; i += 2) {
      A.fromBufferAttribute(E, i); B.fromBufferAttribute(E, i + 1);
      const L = A.distanceTo(B);
      if (L < 1e-4) continue;
      D.copy(B).sub(A).divideScalar(L);
      for (const set of this.garis) this.gores(set, A, B, D, L, 0.014, Math.min(0.07, L * 0.07));
      if (L > 0.5) this.gores(this.bantu, A, B, D, L, 0.09, 0.25 + L * 0.35 * acak());
      if (L > 0.5) this.gores(this.bantu, A, B, D, L, 0.13, 0.15);
    }
    return this;
  }

  private gores(ke: number[], A: THREE.Vector3, B: THREE.Vector3, D: THREE.Vector3, L: number, g: number, lebih: number) {
    const n = L > 1.4 ? 3 : 1;
    const t: THREE.Vector3[] = [];
    for (let j = 0; j <= n; j++) {
      const v = A.clone().lerp(B, j / n);
      if (j === 0) v.addScaledVector(D, -lebih * acak());
      if (j === n) v.addScaledVector(D, lebih * acak());
      const k = Math.min(g, L * 0.12);
      t.push(v.add(new THREE.Vector3(geser(k), geser(k), geser(k))));
    }
    for (let j = 0; j < n; j++) ke.push(...t[j].toArray(), ...t[j + 1].toArray());
  }

  bangun(o: { tebalGaris?: number; bantu?: boolean } = {}): HasilSketsa {
    const grup = new THREE.Group() as HasilSketsa;
    grup.atur = { warna: 1, arsir: 1, garis: 1, tebal: 1.9, isi: true };
    const f = (a: number[]) => new THREE.Float32BufferAttribute(a, 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", f(this.pos)); g.setAttribute("normal", f(this.nor));
    g.setAttribute("halus", f(this.hal)); g.setAttribute("warna", f(this.war));

    const isi = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
      uniforms: { ...bersama, uWarna: { value: 1 }, uArsir: { value: 1 }, uTinggi: { value: this.tinggi } },
    }));
    const tepi = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: vertTepi, fragmentShader: fragTepi, side: THREE.BackSide,
      uniforms: { ...bersama, uTebal: { value: 1.9 }, uLayar },
    }));
    const buat = (arr: number[], warna: string, lebar: number, bening = 1) => {
      const lg = new LineSegmentsGeometry(); lg.setPositions(arr);
      const mat = new LineMaterial({ color: warna, linewidth: lebar, transparent: bening < 1, opacity: bening, fog: true });
      const l = new LineSegments2(lg, mat);
      l.userData.jumlah = arr.length / 6;
      return l;
    };
    const lebar = o.tebalGaris ?? 1.5;
    const garis = this.garis.map((a) => buat(a, TINTA, lebar));
    const bantu = o.bantu ? buat(this.bantu, "#7d86b0", 1, 0.55) : null;
    grup.add(isi, tepi, ...garis);
    if (bantu) { bantu.name = "bantu"; grup.add(bantu); }

    // Dua set garis ditukar beberapa kali per detik, seperti animasi gambar tangan.
    grup.segar = (denyut) => {
      const a = grup.atur;
      isi.material.uniforms.uWarna.value = a.warna;
      isi.material.uniforms.uArsir.value = a.arsir;
      tepi.material.uniforms.uTebal.value = a.tebal;
      isi.visible = a.isi; tepi.visible = a.isi && a.tebal > 0.05;
      garis.forEach((l, i) => {
        l.visible = a.garis > 0 && denyut % 2 === i;
        l.geometry.instanceCount = Math.floor(l.userData.jumlah * Math.min(1, a.garis));
      });
    };
    grup.segar(0);
    return grup;
  }
}

/* Bentuk dasar */
export const kotak = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const tabung = (r1: number, r2: number, t: number, n = 14) => new THREE.CylinderGeometry(r1, r2, t, n);
export const bola = (r: number, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export const gumpal = (r: number) => new THREE.IcosahedronGeometry(r, 1);
export const kerucut = (r: number, t: number, n = 8) => new THREE.ConeGeometry(r, t, n);
/** Prisma dari titik 2D (x,y), ditarik sepanjang z dan dipusatkan. */
export const prisma = (titik: [number, number][], z: number) => {
  const s = new THREE.Shape(titik.map(([a, b]) => new THREE.Vector2(a, b)));
  return new THREE.ExtrudeGeometry(s, { depth: z, bevelEnabled: false }).translate(0, 0, -z / 2);
};
export const campur = (a: number, b: number, t: number) => a + (b - a) * t;
export const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mulus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a)); return t * t * (3 - 2 * t); };
