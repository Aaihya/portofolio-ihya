import * as THREE from "three";
import { bersama } from "./sketsa";

/* Jalan dan petak bangunan yang digambar di lantai buku.
   Jalan hanya punya garis tepi. Petak lonjong berdiri sendiri di bawah tiap bangunan, tidak menyambung ke jalan. */

const vertex = /* glsl */ `attribute float aU; varying float vU; varying vec3 vP; varying float vJ;
  void main(){ vU=aU; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vec4 m=viewMatrix*w; vJ=-m.z; gl_Position=projectionMatrix*m; }`;
const fragment = /* glsl */ `
  uniform float uJadi, uLebar; uniform vec3 uCat, uKertas, uGaris; uniform vec2 uKabut;
  varying float vU; varying vec3 vP; varying float vJ;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.55); }
  float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){
    float d = abs(vU)*uLebar;                                   // jarak dari tengah, satuan dunia
    float luar = uLebar/1.14 + (ns(vP.xz*.8)-.5)*.3 + (ns(vP.xz*3.1)-.5)*.06;
    float dalam = luar - .045 - .05*ns(vP.xz*1.7+9.);           // tebal garis berubah-ubah seperti goresan pulpen
    float aa = fwidth(d)*.9 + .004, n = ns(vP.xz*2.3)*.9;
    vec3 isi = mix(uKertas, uCat*(.95+.08*ns(vP.xz*17.)), smoothstep(n-.04, n+.04, uJadi*1.06-.05));
    vec3 c = mix(isi, uGaris, smoothstep(dalam-aa, dalam+aa, d));
    gl_FragColor = vec4(c, (1.-smoothstep(luar-aa, luar+aa, d))*(1.-smoothstep(uKabut.x-3., uKabut.y-6., vJ)));
  }`;

const TEPI = 1.14; // geometri dilebihkan sedikit supaya garis yang bergoyang tidak terpotong

function pasang(pos: number[], u: number[], idx: number[], lebar: number, warna: string, urut: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(u, 1)); g.setIndex(idx);
  const uJadi = { value: 0 };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uJadi, uLebar: { value: lebar * TEPI }, uCat: { value: new THREE.Color(warna) }, uGaris: { value: new THREE.Color("#6b7396") }, uKertas: bersama.uKertas, uKabut: bersama.uKabut },
  }));
  m.renderOrder = urut; m.frustumCulled = false;
  return { grup: m as THREE.Object3D, cat: (n: number) => { uJadi.value = n; } };
}
export type Petak = ReturnType<typeof pasang>;

/** Pita mengikuti kurva: kertas polos dengan garis di kiri dan kanan. */
export function buatJalan(kurva: THREE.Curve<THREE.Vector3>, lebar: number, ruas: number) {
  const pos: number[] = [], u: number[] = [], idx: number[] = [], v = new THREE.Vector3(), t = new THREE.Vector3(), w = lebar * TEPI;
  for (let i = 0; i <= ruas; i++) {
    kurva.getPoint(i / ruas, v); kurva.getTangent(i / ruas, t);
    const n = Math.hypot(t.x, t.z) || 1, nx = -t.z / n, nz = t.x / n, a = i * 2;
    pos.push(v.x + nx * w, 0.012, v.z + nz * w, v.x - nx * w, 0.012, v.z - nz * w); u.push(1, -1);
    if (i < ruas) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return pasang(pos, u, idx, lebar, "#ffffff", -20).grup;
}

/** Petak lonjong tempat bangunan berdiri. Warnanya muncul bersama bangunannya. */
export function buatPetak(x: number, z: number, rx: number, rz: number, warna: string) {
  const n = 56, pos = [x, 0.01, z], u = [0], idx: number[] = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; pos.push(x + Math.cos(a) * rx * TEPI, 0.01, z + Math.sin(a) * rz * TEPI); u.push(1); if (i < n) idx.push(0, i + 2, i + 1); }
  return pasang(pos, u, idx, (rx + rz) / 2, warna, -12);
}
